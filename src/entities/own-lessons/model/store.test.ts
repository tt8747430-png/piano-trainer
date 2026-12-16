import { afterEach, describe, expect, it, vi } from 'vitest'
import { createOwnLessonsStore, OWN_LESSONS_STORAGE_KEY, OWN_LESSONS_VERSION } from './store'
import type { OwnLesson } from './types'

function memoryStorage(): Storage {
  const held = new Map<string, string>()
  return {
    get length() {
      return held.size
    },
    clear: () => held.clear(),
    getItem: (key) => held.get(key) ?? null,
    key: (index) => [...held.keys()][index] ?? null,
    removeItem: (key) => void held.delete(key),
    setItem: (key, value) => void held.set(key, value),
  }
}

const text = (en: string) => ({ en, ru: '' })

const valid: OwnLesson = {
  id: 'own-lesson-1',
  title: text('Mine'),
  summary: text(''),
  sections: [{ heading: text(''), blocks: [] }],
}

const invalid = {
  id: 'own-lesson-2',
  title: text('Odd'),
  summary: text(''),
  sections: [{ heading: text(''), blocks: [{ kind: 'scale', root: 'C', scale: 'heptatonic' }] }],
  extra: { kept: [1, 'two'] },
}

const savedLessons = (storage: Storage): unknown => {
  const json = storage.getItem(OWN_LESSONS_STORAGE_KEY)
  const saved: unknown = json === null ? null : JSON.parse(json)
  return typeof saved === 'object' && saved !== null && 'state' in saved ? saved.state : null
}

describe('the own lessons store', () => {
  afterEach(() => vi.useRealTimers())

  it('shows the lessons it reads, and saves an unread one back as it was', () => {
    vi.useFakeTimers()
    const storage = memoryStorage()
    storage.setItem(
      OWN_LESSONS_STORAGE_KEY,
      JSON.stringify({
        version: OWN_LESSONS_VERSION,
        state: { lessons: [valid, invalid], courses: [], nextLesson: 3, nextCourse: 1 },
      }),
    )
    const reported: unknown[] = []
    const store = createOwnLessonsStore({ storage, otherTabs: new EventTarget() }, (thrown) =>
      reported.push(thrown),
    )

    expect(store.getState().lessons.map((lesson) => lesson.id)).toStrictEqual(['own-lesson-1'])
    expect(reported).toHaveLength(1)

    const edited = { ...valid, title: text('Mine, edited') }
    store.setState({ lessons: [edited] })
    vi.runAllTimers()

    expect(savedLessons(storage)).toMatchObject({ lessons: [edited, invalid], nextLesson: 3 })
    const lessons = JSON.stringify(savedLessons(storage))
    expect(lessons).toContain(JSON.stringify(invalid))
  })
})
