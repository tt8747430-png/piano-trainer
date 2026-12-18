import type { Lesson } from '@/entities/lesson/@x/course'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createMemoryStorage } from '@/shared/lib'
import {
  createDeviceCoursesStore,
  LEARNER_COURSES_STORAGE_KEY,
  LEARNER_COURSES_VERSION,
} from './store'

const text = (en: string) => ({ en, ru: '' })

const valid: Lesson = {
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
  const json = storage.getItem(LEARNER_COURSES_STORAGE_KEY)
  const saved: unknown = json === null ? null : JSON.parse(json)
  return typeof saved === 'object' && saved !== null && 'state' in saved ? saved.state : null
}

describe('the own lessons store', () => {
  afterEach(() => vi.useRealTimers())

  it('shows the lessons it reads, and saves an unread one back as it was', () => {
    vi.useFakeTimers()
    const storage = createMemoryStorage()
    storage.setItem(
      LEARNER_COURSES_STORAGE_KEY,
      JSON.stringify({
        version: LEARNER_COURSES_VERSION,
        state: { lessons: [valid, invalid], courses: [], nextLesson: 3, nextCourse: 1 },
      }),
    )
    const reported: unknown[] = []
    const store = createDeviceCoursesStore({ storage, otherTabs: new EventTarget() }, (thrown) =>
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
