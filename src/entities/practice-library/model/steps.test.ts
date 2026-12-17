import { describe, expect, it } from 'vitest'
import { createMemoryStorage } from '@/shared/lib'
import {
  createPracticeLibraryStore,
  PRACTICE_LIBRARY_STORAGE_KEY,
  PRACTICE_LIBRARY_VERSION,
} from './store'
import type { OwnProgression } from './types'

const opened = (storage: Storage) =>
  createPracticeLibraryStore({ storage, otherTabs: new EventTarget() })

const savedAt = (version: number, state: unknown) => {
  const storage = createMemoryStorage()
  storage.setItem(PRACTICE_LIBRARY_STORAGE_KEY, JSON.stringify({ state, version }))
  return storage
}

const SAD: OwnProgression = { id: 'mine-1', name: 'Sad loop', line: 'vi-IV-I-V', minor: false }

const VERSION_1 = {
  favourites: { exercises: ['hanon-1'], progressions: ['mine-1', 'pop-axis'] },
  progressions: [SAD],
  nextOwn: 2,
}

const ARRANGED = {
  order: [],
  placeNames: {},
  hiddenPlaces: [],
  folders: [{ id: 'folder-1', name: 'Mornings' }],
  placed: {},
  itemNames: {},
  hiddenItems: [],
  sequence: {},
}

const VERSION_2 = {
  ...VERSION_1,
  arrangements: { exercises: ARRANGED, accompaniment: {}, progressions: {} },
  nextFolder: 2,
}

const VERSION_3 = {
  ...VERSION_2,
  recent: { exercises: ['hanon-1'], accompaniment: [], progressions: ['mine-1'] },
}

describe('the practice library store’s steps', () => {
  it.each([
    [1, VERSION_1],
    [2, VERSION_2],
  ])('reads a version-%i save forward', (version, saved) => {
    const state = opened(savedAt(version, saved)).getState()
    expect(state.progressions).toEqual([SAD])
    expect(state.favourites).toEqual(VERSION_1.favourites)
    expect(state.nextOwn).toBe(2)
  })

  it('keeps a version-2 save’s arrangements', () => {
    const state = opened(savedAt(2, VERSION_2)).getState()
    expect(state.arrangements.exercises.folders).toEqual([{ id: 'folder-1', name: 'Mornings' }])
  })

  it('merges a discarded save into what was kept since, and renames it', () => {
    const discarded = JSON.stringify({ state: VERSION_2, version: 2 })
    const since: OwnProgression = { ...SAD, name: 'Since' }
    const storage = savedAt(PRACTICE_LIBRARY_VERSION, {
      ...VERSION_3,
      favourites: { exercises: [], progressions: ['mine-1'] },
      progressions: [since],
      arrangements: {},
      recent: {},
    })
    storage.setItem(`${PRACTICE_LIBRARY_STORAGE_KEY}.v2`, discarded)

    const store = opened(storage)
    const state = store.getState()

    expect(state.progressions).toEqual([since, { ...SAD, id: 'mine-2' }])
    expect(state.favourites).toEqual({
      exercises: ['hanon-1'],
      progressions: ['mine-1', 'mine-2', 'pop-axis'],
    })
    expect(state.arrangements.exercises.folders).toEqual([{ id: 'folder-1', name: 'Mornings' }])
    expect(state.nextOwn).toBe(3)
    expect(storage.getItem(`${PRACTICE_LIBRARY_STORAGE_KEY}.v2`)).toBeNull()
    expect(storage.getItem(`${PRACTICE_LIBRARY_STORAGE_KEY}.v2.recovered`)).toBe(discarded)

    store.setState({ progressions: [since] })
    expect(opened(storage).getState().progressions).toEqual([since])
  })
})
