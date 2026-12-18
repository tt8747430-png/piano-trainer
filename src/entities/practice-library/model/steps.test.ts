import { describe, expect, it } from 'vitest'
import type { PersonalProgression } from '@/entities/progression-library/@x/practice-library'
import { createMemoryStorage } from '@/shared/lib'
import { PRACTICE_LIBRARY_STEPS } from './steps'
import {
  createPracticeLibraryStore,
  PRACTICE_LIBRARY_STORAGE_KEY,
  PRACTICE_LIBRARY_VERSION,
} from './store'

const opened = (storage: Storage) =>
  createPracticeLibraryStore({ storage, otherTabs: new EventTarget() })

const savedAt = (version: number, state: unknown) => {
  const storage = createMemoryStorage()
  storage.setItem(PRACTICE_LIBRARY_STORAGE_KEY, JSON.stringify({ state, version }))
  return storage
}

const SAD_SAVED = { id: 'mine-1', name: 'Sad loop', line: 'vi-IV-I-V', minor: false }

const SAD = {
  id: 'mine-1',
  name: { en: 'Sad loop', ru: 'Sad loop' },
  line: 'vi-IV-I-V',
  minor: false,
}

const VERSION_1 = {
  favourites: { exercises: ['hanon-1'], progressions: ['mine-1', 'pop-axis'] },
  progressions: [SAD_SAVED],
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

const { nextOwn: _nextOwn, ...VERSION_3_REST } = VERSION_3

const VERSION_4 = {
  ...VERSION_3_REST,
  progressions: [SAD],
  nextProgression: 2,
}

describe('the practice library save, version 3 to 4', () => {
  it('keeps the progressions, each named in both languages, and counts on from nextProgression', () => {
    expect(PRACTICE_LIBRARY_STEPS[3](VERSION_3)).toStrictEqual(VERSION_4)
  })

  it('leaves a save it cannot read as it is', () => {
    expect(PRACTICE_LIBRARY_STEPS[3]('broken')).toBe('broken')
  })
})

const SAD_NOW: PersonalProgression = { ...SAD, id: 'progression-1' }

const PLACES = {
  order: ['folder-1'],
  placeNames: { shelf: 'Shelf' },
  hiddenPlaces: [],
  folders: [{ id: 'folder-1', name: 'Mornings' }],
}

const VERSION_4_ARRANGED = {
  ...VERSION_4,
  favourites: { exercises: ['hanon-1', 'my-1'], progressions: ['mine-1', 'pop-axis'] },
  recent: {
    exercises: ['hanon-1'],
    accompaniment: ['pattern:my-2', 'pattern:waltz', 'study:my-2'],
    progressions: ['mine-1', 'pop-axis'],
  },
  arrangements: {
    exercises: { ...PLACES, placed: { 'my-1': 'folder-1' }, hiddenItems: ['my-1'] },
    accompaniment: {
      ...PLACES,
      placed: { 'pattern:my-2': 'folder-1', 'pattern:waltz': 'shelf' },
      itemNames: { 'pattern:my-2': 'Mine' },
      hiddenItems: ['pattern:my-3'],
      sequence: { 'folder-1': ['pattern:my-2', 'pattern:waltz'] },
    },
    progressions: {
      ...PLACES,
      placed: { 'mine-1': 'folder-1' },
      itemNames: { 'mine-1': 'Sad' },
      hiddenItems: ['mine-2', 'pop-axis'],
      sequence: { 'folder-1': ['mine-1', 'pop-axis'] },
    },
  },
}

describe('the practice library save, version 4 to 5', () => {
  it('gives the learner’s progressions and patterns their per-kind ids wherever the save holds them', () => {
    expect(PRACTICE_LIBRARY_STEPS[4](VERSION_4_ARRANGED)).toStrictEqual({
      ...VERSION_4_ARRANGED,
      progressions: [SAD_NOW],
      favourites: { exercises: ['hanon-1', 'my-1'], progressions: ['progression-1', 'pop-axis'] },
      recent: {
        exercises: ['hanon-1'],
        accompaniment: ['pattern:pattern-2', 'pattern:waltz', 'study:my-2'],
        progressions: ['progression-1', 'pop-axis'],
      },
      arrangements: {
        exercises: { ...PLACES, placed: { 'my-1': 'folder-1' }, hiddenItems: ['my-1'] },
        accompaniment: {
          ...PLACES,
          placed: { 'pattern:pattern-2': 'folder-1', 'pattern:waltz': 'shelf' },
          itemNames: { 'pattern:pattern-2': 'Mine' },
          hiddenItems: ['pattern:pattern-3'],
          sequence: { 'folder-1': ['pattern:pattern-2', 'pattern:waltz'] },
        },
        progressions: {
          ...PLACES,
          placed: { 'progression-1': 'folder-1' },
          itemNames: { 'progression-1': 'Sad' },
          hiddenItems: ['progression-2', 'pop-axis'],
          sequence: { 'folder-1': ['progression-1', 'pop-axis'] },
        },
      },
    })
  })

  it('leaves a save it cannot read as it is', () => {
    expect(PRACTICE_LIBRARY_STEPS[4]('broken')).toBe('broken')
  })
})

const VERSION_5 = PRACTICE_LIBRARY_STEPS[4](VERSION_4_ARRANGED)

describe('the practice library save, version 5 to 6', () => {
  it('turns each library’s folders into collections, keeping moves and order in catalog places', () => {
    const { arrangements: _arrangements, ...rest } = VERSION_4_ARRANGED
    const kept = { order: ['folder-1'], placeNames: { shelf: 'Shelf' }, hiddenPlaces: [] }
    expect(PRACTICE_LIBRARY_STEPS[5](VERSION_5)).toStrictEqual({
      ...rest,
      progressions: [SAD_NOW],
      favourites: { exercises: ['hanon-1', 'my-1'], progressions: ['progression-1', 'pop-axis'] },
      recent: {
        exercises: ['hanon-1'],
        accompaniment: ['pattern:pattern-2', 'pattern:waltz', 'study:my-2'],
        progressions: ['progression-1', 'pop-axis'],
      },
      arrangements: {
        exercises: { ...kept, placed: {}, hiddenItems: ['my-1'] },
        accompaniment: {
          ...kept,
          placed: { 'pattern:waltz': 'shelf' },
          sequence: {},
          itemNames: { 'pattern:pattern-2': 'Mine' },
          hiddenItems: ['pattern:pattern-3'],
        },
        progressions: {
          ...kept,
          placed: {},
          sequence: {},
          itemNames: { 'progression-1': 'Sad' },
          hiddenItems: ['progression-2', 'pop-axis'],
        },
      },
      collections: [
        {
          id: 'folder-1',
          kind: 'exercises',
          name: 'Mornings',
          parent: null,
          items: ['my-1'],
        },
        {
          id: 'folder-1',
          kind: 'accompaniment',
          name: 'Mornings',
          parent: null,
          items: ['pattern:pattern-2'],
        },
        {
          id: 'folder-1',
          kind: 'progressions',
          name: 'Mornings',
          parent: null,
          items: ['progression-1'],
        },
      ],
    })
  })

  it('leaves a save it cannot read as it is', () => {
    expect(PRACTICE_LIBRARY_STEPS[5]('broken')).toBe('broken')
  })
})

describe('the practice library store’s steps', () => {
  it.each([
    [1, VERSION_1],
    [2, VERSION_2],
    [3, VERSION_3],
    [4, VERSION_4],
  ])('reads a version-%i save forward', (version, saved) => {
    const state = opened(savedAt(version, saved)).getState()
    expect(state.progressions).toEqual([SAD_NOW])
    expect(state.favourites).toEqual({
      exercises: ['hanon-1'],
      progressions: ['progression-1', 'pop-axis'],
    })
    expect(state.nextProgression).toBe(2)
  })

  it('reads a version-5 save forward into collections, keeping the old save', () => {
    const storage = savedAt(5, VERSION_5)
    const state = opened(storage).getState()
    expect(state.collections.map((each) => [each.kind, each.id, each.items])).toEqual([
      ['exercises', 'folder-1', ['my-1']],
      ['accompaniment', 'folder-1', ['pattern:pattern-2']],
      ['progressions', 'folder-1', ['progression-1']],
    ])
    expect(state.arrangements.accompaniment.placed).toEqual({ 'pattern:waltz': 'shelf' })
    expect(storage.getItem(`${PRACTICE_LIBRARY_STORAGE_KEY}.v5`)).toBe(
      JSON.stringify({ state: VERSION_5, version: 5 }),
    )
  })

  const MORNINGS = {
    id: 'folder-1',
    kind: 'exercises',
    name: 'Mornings',
    parent: null,
    items: [],
  }

  it('keeps a version-2 save’s folders, as collections', () => {
    const state = opened(savedAt(2, VERSION_2)).getState()
    expect(state.collections).toEqual([MORNINGS])
    expect(state.nextFolder).toBe(2)
  })

  it('merges a discarded save into what was kept since, and renames it', () => {
    const discarded = JSON.stringify({ state: VERSION_2, version: 2 })
    const since: PersonalProgression = { ...SAD_NOW, name: { en: 'Since', ru: 'Since' } }
    const storage = savedAt(PRACTICE_LIBRARY_VERSION, {
      ...VERSION_4,
      favourites: { exercises: [], progressions: ['progression-1'] },
      progressions: [since],
      arrangements: {},
      recent: {},
    })
    storage.setItem(`${PRACTICE_LIBRARY_STORAGE_KEY}.v2`, discarded)

    const store = opened(storage)
    const state = store.getState()

    expect(state.progressions).toEqual([since, { ...SAD, id: 'progression-2' }])
    expect(state.favourites).toEqual({
      exercises: ['hanon-1'],
      progressions: ['progression-1', 'progression-2', 'pop-axis'],
    })
    expect(state.collections).toEqual([MORNINGS])
    expect(state.nextProgression).toBe(3)
    expect(storage.getItem(`${PRACTICE_LIBRARY_STORAGE_KEY}.v2`)).toBeNull()
    expect(storage.getItem(`${PRACTICE_LIBRARY_STORAGE_KEY}.v2.recovered`)).toBe(discarded)

    store.setState({ progressions: [since] })
    expect(opened(storage).getState().progressions).toEqual([since])
  })
})
