import { describe, expect, it } from 'vitest'
import { createPracticeLibraryStore } from '@/entities/practice-library'
import { createMemoryStorage } from '@/shared/lib'
import { personalProgressionSource } from './sources'

const opened = () => {
  const store = createPracticeLibraryStore({
    storage: createMemoryStorage(),
    otherTabs: new EventTarget(),
  })
  const source = personalProgressionSource(store)
  const { editing, making } = source
  if (!editing || !making) throw new Error('A personal source edits and makes')
  return { store, source, editing, making }
}

describe('the personal progressions', () => {
  it('makes a progression whose line is its major or minor line', () => {
    const { source, making } = opened()
    const id = making.create({ name: ' Sad loop ', line: 'vi-IV-I-V', minor: true })
    expect(id).toBe('progression-1')
    expect(source.items()).toStrictEqual([
      {
        id: 'progression-1',
        style: 'personal',
        name: { en: 'Sad loop', ru: 'Sad loop' },
        minor: 'vi-IV-I-V',
      },
    ])
  })

  it('refuses a name left empty or a line with no numerals', () => {
    const { making } = opened()
    expect(making.create({ name: ' ', line: 'I-V', minor: false })).toBeNull()
    expect(making.create({ name: 'Loop', line: '', minor: false })).toBeNull()
  })

  it('saves a change and renames in one language', () => {
    const { source, editing, making } = opened()
    const id = making.create({ name: 'Loop', line: 'I-V', minor: false }) ?? ''
    expect(
      editing.save(id, {
        name: { en: 'Loop', ru: 'Петля' },
        line: 'I-IV',
        minor: false,
        mode: 'dorian',
      }),
    ).toBe(true)
    expect(editing.rename(id, 'Round', 'en')).toBe(true)
    expect(source.items()[0]).toStrictEqual({
      id,
      style: 'personal',
      name: { en: 'Round', ru: 'Петля' },
      mode: 'dorian',
      major: 'I-IV',
    })
  })

  it('removes a progression from the favourites too, and puts both back on undo', () => {
    const { store, source, editing, making } = opened()
    const id = making.create({ name: 'Loop', line: 'I-V', minor: false }) ?? ''
    store.setState({ favourites: { exercises: [], progressions: [id] } })
    const undo = editing.remove(id)
    expect(source.items()).toStrictEqual([])
    expect(store.getState().favourites.progressions).toStrictEqual([])
    undo?.()
    expect(source.items().map((each) => each.id)).toStrictEqual([id])
    expect(store.getState().favourites.progressions).toStrictEqual([id])
  })
})
