import { describe, expect, it, vi } from 'vitest'
import { isRecord, listOf, readSave, recordOf, type StoredSave } from './saved'
import { createMemoryStorage } from './safe-storage'
import { createSavedStore, saveNow } from './saved-store'

interface Shelf {
  readonly items: readonly string[]
  readonly merges: number
}

const KEY = 'pt-test-shelf'
const EMPTY: Shelf = { items: [], merges: 0 }

const read = (saved: unknown, current: Shelf): Shelf =>
  isRecord(saved) && Array.isArray(saved.items)
    ? {
        items: saved.items.filter((item): item is string => typeof item === 'string'),
        merges: typeof saved.merges === 'number' ? saved.merges : 0,
      }
    : current

const STEPS = {
  1: (saved: unknown) => (isRecord(saved) ? { items: saved.things } : saved),
  2: (saved: unknown) => saved,
}

const merged = (recovered: Shelf, current: Shelf): Shelf => ({
  items: [...new Set([...current.items, ...recovered.items])],
  merges: current.merges + 1,
})

const opened = (storage: Storage, merging = true) =>
  createSavedStore(
    {
      key: KEY,
      version: 3,
      initial: EMPTY,
      read,
      steps: STEPS,
      recover: { discardedBelow: 3, ...(merging ? { merge: merged } : {}) },
    },
    { storage, otherTabs: new EventTarget() },
  )

const save = (state: unknown, version: number) => JSON.stringify({ state, version })

describe('a saved store’s set-aside saves', () => {
  it('carries a discarded save forward, merges it into the state kept since, and renames it', () => {
    const storage = createMemoryStorage()
    const discarded = save({ things: ['old'] }, 1)
    storage.setItem(KEY, save({ items: ['new'], merges: 0 }, 3))
    storage.setItem(`${KEY}.v1`, discarded)
    const carried = save({ items: ['carried'] }, 3)
    storage.setItem(`${KEY}.v3`, carried)

    const store = opened(storage)

    expect(store.getState()).toEqual({ items: ['new', 'old'], merges: 1 })
    expect(storage.getItem(`${KEY}.v1`)).toBeNull()
    expect(storage.getItem(`${KEY}.v1.recovered`)).toBe(discarded)
    expect(storage.getItem(`${KEY}.v3`)).toBe(carried)
  })

  it('merges once: a second load, as another tab opening, finds nothing left to merge', () => {
    const storage = createMemoryStorage()
    storage.setItem(`${KEY}.v2`, save({ items: ['old'] }, 2))
    const first = opened(storage)
    first.setState({ items: ['new'] })

    const second = opened(storage)

    expect(first.getState().merges).toBe(1)
    expect(second.getState()).toEqual({ items: ['new'], merges: 1 })
  })

  it('merges the newest set-aside save first, each once', () => {
    const storage = createMemoryStorage()
    storage.setItem(`${KEY}.v1`, save({ things: ['oldest'] }, 1))
    storage.setItem(`${KEY}.v2`, save({ items: ['older'] }, 2))
    expect(opened(storage).getState()).toEqual({ items: ['older', 'oldest'], merges: 2 })
  })

  it('keeps a copy already recovered as it was', () => {
    const storage = createMemoryStorage()
    storage.setItem(`${KEY}.v2.recovered`, 'first')
    storage.setItem(`${KEY}.v2`, save({ items: ['old'] }, 2))
    opened(storage)
    expect(storage.getItem(`${KEY}.v2.recovered`)).toBe('first')
    expect(storage.getItem(`${KEY}.v2`)).toBeNull()
  })

  it('without a merge, recovers only into a state still as it started', () => {
    const fresh = createMemoryStorage()
    fresh.setItem(`${KEY}.v2`, save({ items: ['old'] }, 2))
    expect(opened(fresh, false).getState()).toEqual({ items: ['old'], merges: 0 })

    const used = createMemoryStorage()
    const discarded = save({ items: ['old'] }, 2)
    used.setItem(KEY, save({ items: ['new'] }, 3))
    used.setItem(`${KEY}.v2`, discarded)
    expect(opened(used, false).getState()).toEqual({ items: ['new'], merges: 0 })
    expect(used.getItem(`${KEY}.v2`)).toBe(discarded)
  })
})

describe('a save that moved to a new key', () => {
  const read = (saved: unknown) =>
    isRecord(saved) && Array.isArray(saved['items'])
      ? { items: saved['items'].map(String) }
      : { items: [] }
  const opened = (storage: Storage) =>
    createSavedStore<{ items: readonly string[] }>(
      { key: 'pt-new', movedFrom: 'pt-old', version: 1, initial: { items: [] }, read },
      { storage, otherTabs: new EventTarget() },
    )

  it('is read from the old key the first time, and the old save is kept', () => {
    const storage = createMemoryStorage()
    const old = JSON.stringify({ state: { items: ['hymn'] }, version: 1 })
    storage.setItem('pt-old', old)
    storage.setItem('pt-old.v0', 'an older save')
    expect(opened(storage).getState()).toEqual({ items: ['hymn'] })
    expect(storage.getItem('pt-old')).toBe(old)
    expect(storage.getItem('pt-new.v0')).toBe('an older save')
  })

  it('is not read from the old key once the new key holds a save', () => {
    const storage = createMemoryStorage()
    storage.setItem('pt-old', JSON.stringify({ state: { items: ['old'] }, version: 1 }))
    storage.setItem('pt-new', JSON.stringify({ state: { items: ['new'] }, version: 1 }))
    expect(opened(storage).getState()).toEqual({ items: ['new'] })
  })
})

describe('a save taken into another', () => {
  interface Kept {
    readonly items: readonly string[]
  }
  const read = (saved: unknown): Kept =>
    isRecord(saved) && Array.isArray(saved['items'])
      ? { items: saved['items'].map(String) }
      : { items: [] }
  const takenIn = (saved: unknown): unknown => {
    if (!isRecord(saved)) return saved
    const { notes, ...rest } = saved
    const taken = isRecord(notes) && Array.isArray(notes['list']) ? notes['list'].map(String) : []
    const items = Array.isArray(rest['items']) ? rest['items'].map(String) : []
    return { ...rest, items: [...items, ...taken] }
  }
  const opened = (storage: Storage) =>
    createSavedStore<Kept>(
      {
        key: 'pt-songs',
        version: 3,
        initial: { items: [] },
        read,
        steps: {
          1: (saved) => (isRecord(saved) ? { ...saved, items: saved['songs'] } : saved),
          2: takenIn,
        },
        takes: {
          key: 'pt-notes',
          version: 2,
          steps: { 1: (saved) => (isRecord(saved) ? { list: saved['mine'] } : saved) },
          field: 'notes',
          at: 2,
        },
      },
      { storage, otherTabs: new EventTarget() },
    )
  const NOTES_1 = JSON.stringify({ state: { mine: ['psalm'] }, version: 1 })

  it('is read into the save at its step, and both old saves are kept', () => {
    const storage = createMemoryStorage()
    const songs = JSON.stringify({ state: { songs: ['hymn'] }, version: 1 })
    storage.setItem('pt-songs', songs)
    storage.setItem('pt-notes', NOTES_1)
    expect(opened(storage).getState()).toEqual({ items: ['hymn', 'psalm'] })
    expect(storage.getItem('pt-notes')).toBeNull()
    expect(storage.getItem('pt-notes.v1')).toBe(NOTES_1)
    expect(storage.getItem('pt-songs.v1')).toBe(songs)
  })

  it('is read in when there is no save to take it', () => {
    const storage = createMemoryStorage()
    storage.setItem('pt-notes', NOTES_1)
    expect(opened(storage).getState()).toEqual({ items: ['psalm'] })
  })

  it('is read into a save already past its step by the step itself', () => {
    const storage = createMemoryStorage()
    storage.setItem('pt-songs', JSON.stringify({ state: { items: ['hymn'] }, version: 3 }))
    storage.setItem('pt-notes', JSON.stringify({ state: { list: ['carol'] }, version: 2 }))
    expect(opened(storage).getState()).toEqual({ items: ['hymn', 'carol'] })
    expect(opened(storage).getState()).toEqual({ items: ['hymn', 'carol'] })
  })

  it('leaves both alone when the save is newer than the app', () => {
    const storage = createMemoryStorage()
    const newer = JSON.stringify({ state: { items: ['later'] }, version: 4 })
    storage.setItem('pt-songs', newer)
    storage.setItem('pt-notes', NOTES_1)
    opened(storage)
    expect(storage.getItem('pt-notes')).toBe(NOTES_1)
  })
})

it('writes at once when the page is already hidden, since it may be closing', () => {
  const storage = createMemoryStorage()
  const store = opened(storage)
  vi.stubGlobal('document', { visibilityState: 'hidden' })
  store.setState({ items: ['last take'] })
  vi.unstubAllGlobals()
  expect(storage.getItem(KEY)).toContain('last take')
})

describe('two tabs open on one save', () => {
  const both = (_key: string, mine: StoredSave, theirs: StoredSave, base: StoredSave) => {
    const [here, there, before] = [mine, theirs, base].map(
      (side) => new Set(listOf(recordOf(side.state).items)),
    )
    const items = [...new Set([...(there ?? []), ...(here ?? [])])].filter(
      (item) => (here?.has(item) && there?.has(item)) || !before?.has(item),
    )
    return { ...mine, state: { ...recordOf(mine.state), items } }
  }

  function tabs(saved: string | null) {
    const disk = createMemoryStorage()
    if (saved !== null) disk.setItem(KEY, saved)
    const tab = () =>
      createSavedStore(
        { key: KEY, version: 3, initial: EMPTY, read, steps: STEPS },
        { storage: { ...disk, length: 0 }, otherTabs: new EventTarget(), join: both },
      )
    const itemsSaved = (): unknown => recordOf(readSave(disk.getItem(KEY))?.state).items
    return { disk, one: tab(), other: tab(), itemsSaved }
  }

  it('keep both changes when the second has not heard of the first yet', () => {
    const { one, other, itemsSaved } = tabs(save({ items: ['waltz', 'hymn'] }, 3))
    one.setState({ items: ['waltz', 'hymn', 'study'] })
    saveNow()
    other.setState({ items: ['hymn', 'carol'] })
    saveNow()
    expect(itemsSaved()).toEqual(['hymn', 'study', 'carol'])
    expect(other.getState().items).toEqual(['hymn', 'study', 'carol'])
  })

  it('put a change still waiting on top of a backup restored meanwhile, whatever its version', () => {
    const { disk, one, itemsSaved } = tabs(save({ items: ['waltz'] }, 3))
    one.setState({ items: ['waltz', 'just now'] })
    disk.setItem(KEY, save({ things: ['restored'] }, 1))
    saveNow()
    expect(itemsSaved()).toEqual(['restored', 'just now'])
  })
})
