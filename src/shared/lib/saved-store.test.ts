// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { createMemoryStorage } from './safe-storage'
import { isRecord } from './saved'
import { createSavedStore } from './saved-store'
import { savedIn } from '@/shared/test/saved'

interface Count {
  readonly count: number
}

const KEY = 'pt-count'
const read = (saved: unknown, current: Count): Count =>
  isRecord(saved) && typeof saved.count === 'number' ? { count: saved.count } : current

function save(storage: Storage, state: unknown, version: number) {
  const json = JSON.stringify({ state, version })
  storage.setItem(KEY, json)
  return json
}

function counter(storage = createMemoryStorage(), signal?: AbortSignal) {
  const otherTabs = new EventTarget()
  const store = createSavedStore(
    { key: KEY, version: 2, initial: { count: 0 }, read },
    { storage, otherTabs, signal },
  )
  const savedElsewhere = (state: unknown, version: number) =>
    otherTabs.dispatchEvent(
      new StorageEvent('storage', { key: KEY, newValue: save(storage, state, version) }),
    )
  return { storage, store, savedElsewhere }
}

const STEPS = {
  1: (saved: unknown) => (isRecord(saved) ? { count: saved.tally } : saved),
}

function carried(storage = createMemoryStorage()) {
  const otherTabs = new EventTarget()
  const store = createSavedStore(
    { key: KEY, version: 2, initial: { count: 0 }, read, steps: STEPS },
    { storage, otherTabs },
  )
  const savedElsewhere = (state: unknown, version: number) =>
    otherTabs.dispatchEvent(
      new StorageEvent('storage', { key: KEY, newValue: save(storage, state, version) }),
    )
  return { storage, store, savedElsewhere }
}

describe('createSavedStore', () => {
  it('saves its state under its key, in its version', () => {
    const { storage, store } = counter()
    store.setState({ count: 3 })
    expect(JSON.parse(savedIn(storage, KEY) ?? 'null')).toEqual({ state: { count: 3 }, version: 2 })
  })

  it('saves what `write` makes of its state, and reads it back through `read`', () => {
    const storage = createMemoryStorage()
    const options = {
      key: KEY,
      version: 1,
      initial: { count: 0 },
      write: ({ count }: Count) => ({ n: count }),
      read: (saved: unknown, current: Count): Count =>
        isRecord(saved) && typeof saved.n === 'number' ? { count: saved.n } : current,
    }
    const store = createSavedStore(options, { storage, otherTabs: new EventTarget() })
    store.setState({ count: 7 })
    expect(JSON.parse(savedIn(storage, KEY) ?? 'null')).toEqual({ state: { n: 7 }, version: 1 })
    const again = createSavedStore(options, { storage, otherTabs: new EventTarget() })
    expect(again.getState()).toEqual({ count: 7 })
  })

  it('reads a save of its version for what it can', () => {
    const storage = createMemoryStorage()
    save(storage, { count: 4, more: true }, 2)
    expect(counter(storage).store.getState()).toEqual({ count: 4 })
  })

  it.each([1, 3])('keeps a version-%i save aside under its own key, never losing it', (version) => {
    const storage = createMemoryStorage()
    const json = save(storage, { count: 4 }, version)
    counter(storage)
    expect(savedIn(storage, `${KEY}.v${version}`)).toBe(json)
  })

  it('keeps the first save of a version aside, not a later one over it', () => {
    const storage = createMemoryStorage()
    const first = save(storage, { count: 4 }, 1)
    counter(storage)
    save(storage, { count: 9 }, 1)
    counter(storage)
    expect(savedIn(storage, `${KEY}.v1`)).toBe(first)
  })

  it('keeps nothing aside for a save of its own version', () => {
    const storage = createMemoryStorage()
    save(storage, { count: 4 }, 2)
    counter(storage)
    expect(savedIn(storage, `${KEY}.v2`)).toBeNull()
  })

  it.each([1, 3])(
    'starts from its initial state over a version-%i save, and saves that',
    (version) => {
      const storage = createMemoryStorage()
      save(storage, { count: 4 }, version)
      expect(counter(storage).store.getState()).toEqual({ count: 0 })
      expect(JSON.parse(savedIn(storage, KEY) ?? 'null')).toEqual({
        state: { count: 0 },
        version: 2,
      })
    },
  )

  it.each([
    ['without a version', { state: { count: 4 } }],
    ['of a version that is not a number', { state: { count: 4 }, version: '2' }],
  ])('starts from its initial state over a save %s, and saves that', (_, saved) => {
    const storage = createMemoryStorage()
    storage.setItem(KEY, JSON.stringify(saved))
    expect(counter(storage).store.getState()).toEqual({ count: 0 })
    expect(JSON.parse(savedIn(storage, KEY) ?? 'null')).toEqual({
      state: { count: 0 },
      version: 2,
    })
  })

  it('starts from its initial state over a save that is not JSON', () => {
    const storage = createMemoryStorage()
    storage.setItem(KEY, '{oops')
    expect(counter(storage).store.getState()).toEqual({ count: 0 })
  })

  it('keeps its initial state for what a save cannot give', () => {
    const storage = createMemoryStorage()
    save(storage, { count: 'four' }, 2)
    expect(counter(storage).store.getState()).toEqual({ count: 0 })
  })

  it('takes in what another tab saved, so its next save keeps it', () => {
    const { store, savedElsewhere } = counter()
    savedElsewhere({ count: 5 }, 2)
    expect(store.getState()).toEqual({ count: 5 })
  })

  it('stops following other tabs once its signal aborts, so nothing there holds it', () => {
    const following = new AbortController()
    const { store, savedElsewhere } = counter(createMemoryStorage(), following.signal)
    following.abort()
    savedElsewhere({ count: 5 }, 2)
    expect(store.getState()).toEqual({ count: 0 })
  })

  it('leaves another version’s save in another tab alone, never writing it back in its own', () => {
    const { storage, store, savedElsewhere } = counter()
    savedElsewhere({ count: 5, more: true }, 3)
    expect(store.getState()).toEqual({ count: 0 })
    expect(JSON.parse(savedIn(storage, KEY) ?? 'null')).toEqual({
      state: { count: 5, more: true },
      version: 3,
    })
  })

  it('carries an older save forward through its steps, keeping the old save aside as it was', () => {
    const storage = createMemoryStorage()
    const old = save(storage, { tally: 4 }, 1)
    expect(carried(storage).store.getState()).toEqual({ count: 4 })
    expect(savedIn(storage, `${KEY}.v1`)).toBe(old)
    expect(JSON.parse(savedIn(storage, KEY) ?? 'null')).toEqual({
      state: { count: 4 },
      version: 2,
    })
  })

  it.each([0, 3])('starts empty over a version-%i save no step reaches', (version) => {
    const storage = createMemoryStorage()
    save(storage, { tally: 4, count: 4 }, version)
    expect(carried(storage).store.getState()).toEqual({ count: 0 })
    expect(savedIn(storage, `${KEY}.v${version}`)).not.toBeNull()
  })

  it('carries forward an older save another tab wrote', () => {
    const { store, savedElsewhere } = carried()
    savedElsewhere({ tally: 7 }, 1)
    expect(store.getState()).toEqual({ count: 7 })
  })
})
