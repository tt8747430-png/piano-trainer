import { persist, type PersistStorage } from 'zustand/middleware'
import { createStore, type StoreApi } from 'zustand/vanilla'
import { followOtherTabs, versionOf } from './other-tabs'
import { safeLocalStorage } from './safe-storage'
import { isRecord } from './saved'

export interface SavingOptions {
  readonly storage?: Storage
  readonly otherTabs?: EventTarget
  readonly signal?: AbortSignal
}

const DISCARDED = Symbol('discarded')

export type SaveSteps = Readonly<Record<number, (saved: unknown) => unknown>>

function stepsBetween(from: number, to: number, steps: SaveSteps) {
  if (!Number.isInteger(from) || from >= to) return null
  const between = []
  for (let version = from; version < to; version += 1) {
    const step = steps[version]
    if (!step) return null
    between.push(step)
  }
  return between
}

function carryForward(saved: unknown, from: number, to: number, steps: SaveSteps) {
  const between = stepsBetween(from, to, steps)
  return between ? between.reduce((state, step) => step(state), saved) : DISCARDED
}

export function carriedForward(
  saved: unknown,
  from: number,
  to: number,
  steps: SaveSteps,
): Record<string, unknown> | null {
  const carried = carryForward(saved, from, to, steps)
  return isRecord(carried) ? carried : null
}

const waiting = new Map<Storage, Map<string, unknown>>()
const SAVE_AFTER_MS = 150

function saveStorage(storage: Storage) {
  const names = waiting.get(storage)
  waiting.delete(storage)
  for (const [name, value] of names ?? []) saveUnlessNewer(storage, name, value)
}

export function saveNow() {
  for (const storage of [...waiting.keys()]) saveStorage(storage)
}

const newerSaveSeen = new Set<() => void>()

export function onNewerSave(listener: () => void): () => void {
  newerSaveSeen.add(listener)
  return () => newerSaveSeen.delete(listener)
}

function saveUnlessNewer(storage: Storage, name: string, value: unknown) {
  const json = storage.getItem(name)
  const stored = versionOf(json)
  const own = isRecord(value) && typeof value.version === 'number' ? value.version : undefined
  if (json !== null && stored !== undefined && own !== undefined && stored > own) {
    const aside = `${name}.v${own}`
    storage.setItem(
      storage.getItem(aside) === null ? aside : `${aside}.newest`,
      JSON.stringify(value),
    )
    for (const listener of newerSaveSeen) listener()
    return
  }
  storage.setItem(name, JSON.stringify(value))
}

const pageHidden = () => typeof document !== 'undefined' && document.visibilityState === 'hidden'

if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', saveNow)
  document.addEventListener('visibilitychange', () => {
    if (pageHidden()) saveNow()
  })
}

function savesIn(storage: Storage): PersistStorage<unknown> {
  return {
    getItem: (name) => {
      const queued = waiting.get(storage)
      const json = queued?.has(name) ? JSON.stringify(queued.get(name)) : storage.getItem(name)
      if (json === null) return null
      let saved: unknown
      try {
        saved = JSON.parse(json)
      } catch {
        return null
      }
      return isRecord(saved) && typeof saved.version === 'number'
        ? { state: saved.state, version: saved.version }
        : { state: undefined, version: Number.NaN }
    },
    setItem: (name, value) => {
      const names = waiting.get(storage)
      if (names) {
        names.set(name, value)
        return
      }
      waiting.set(storage, new Map([[name, value]]))
      if (pageHidden()) {
        saveStorage(storage)
        return
      }
      setTimeout(() => saveStorage(storage), SAVE_AFTER_MS)
    },
    removeItem: (name) => {
      waiting.get(storage)?.delete(name)
      storage.removeItem(name)
    },
  }
}

function keepOtherVersion(storage: Storage, key: string, version: number) {
  const json = storage.getItem(key)
  if (json === null) return
  let saved: unknown
  try {
    saved = JSON.parse(json)
  } catch {
    saved = null
  }
  const savedVersion = isRecord(saved) ? saved.version : undefined
  if (savedVersion === version) return
  const aside = `${key}.v${typeof savedVersion === 'number' ? savedVersion : 'unknown'}`
  if (storage.getItem(aside) === null) storage.setItem(aside, json)
}

function setAsideIn(storage: Storage, key: string, version: number) {
  const aside = `${key}.v${version}.unread`
  return (part: unknown) => {
    const json = storage.getItem(aside)
    let kept: unknown
    try {
      kept = json === null ? [] : JSON.parse(json)
    } catch {
      kept = [json]
    }
    const parts: unknown[] = Array.isArray(kept) ? kept : [kept]
    const text = JSON.stringify(part)
    if (parts.some((each) => JSON.stringify(each) === text)) return
    storage.setItem(aside, JSON.stringify([...parts, part]))
  }
}

export interface SetAsideRecovery<State> {
  readonly discardedBelow: number
  readonly merge?: (recovered: State, current: State) => State
}

const RECOVERED = '.recovered'

function savedIn(json: string): { state: unknown; version: number } | null {
  try {
    const saved: unknown = JSON.parse(json)
    return isRecord(saved) && typeof saved.version === 'number'
      ? { state: saved.state, version: saved.version }
      : null
  } catch {
    return null
  }
}

function recoverSetAside<State>(
  storage: Storage,
  store: StoreApi<State>,
  {
    key,
    version,
    initial,
    read,
    write,
    steps,
    setAside,
    recover: { discardedBelow, merge },
  }: {
    key: string
    version: number
    initial: State
    read: (saved: unknown, current: State, setAside: (part: unknown) => void) => State
    write: (state: State) => unknown
    steps: SaveSteps
    setAside: (part: unknown) => void
    recover: SetAsideRecovery<State>
  },
) {
  const untouched = JSON.stringify(write(initial))
  for (let from = Math.min(discardedBelow, version) - 1; from >= 1; from -= 1) {
    const aside = `${key}.v${from}`
    const json = storage.getItem(aside)
    const saved = json === null ? null : savedIn(json)
    if (json === null || saved === null || saved.version !== from) continue
    const carried = carryForward(saved.state, from, version, steps)
    if (carried === DISCARDED) continue
    const recovered = read(carried, initial, setAside)
    const current = store.getState()
    const merged = merge
      ? merge(recovered, current)
      : JSON.stringify(write(current)) === untouched
        ? recovered
        : null
    if (merged === null) continue
    if (storage.getItem(`${aside}${RECOVERED}`) === null)
      storage.setItem(`${aside}${RECOVERED}`, json)
    storage.removeItem(aside)
    store.setState(merged, true)
  }
}

function moveSaves(storage: Storage, from: string, to: string) {
  if (storage.getItem(to) !== null) return
  const names = Array.from({ length: storage.length }, (_, at) => storage.key(at))
  for (const name of names) {
    if (name === null || (name !== from && !name.startsWith(`${from}.`))) continue
    const json = storage.getItem(name)
    const moved = `${to}${name.slice(from.length)}`
    if (json !== null && storage.getItem(moved) === null) storage.setItem(moved, json)
  }
}

export interface TakenSave {
  readonly key: string
  readonly version: number
  readonly steps: SaveSteps
  readonly field: string
  readonly at: number
}

function forwardTo(saved: { state: unknown; version: number }, to: number, steps: SaveSteps) {
  return saved.version === to ? saved.state : carryForward(saved.state, saved.version, to, steps)
}

function takeIn(
  storage: Storage,
  key: string,
  version: number,
  steps: SaveSteps,
  taken: TakenSave,
) {
  const json = storage.getItem(taken.key)
  const ownJson = storage.getItem(key)
  const own = ownJson === null ? null : savedIn(ownJson)
  if (json === null || (own !== null && own.version > version)) return
  const old = savedIn(json)
  const aside = `${taken.key}.v${old?.version ?? 'unknown'}`
  if (storage.getItem(aside) === null) storage.setItem(aside, json)
  storage.removeItem(taken.key)
  const carried = old ? forwardTo(old, taken.version, taken.steps) : DISCARDED
  const step = steps[taken.at]
  if (carried === DISCARDED || !step) return
  keepOtherVersion(storage, key, version)
  const later = own !== null && own.version > taken.at
  const state = own ? forwardTo(own, later ? version : taken.at, steps) : {}
  if (state === DISCARDED) return
  const into = { ...(isRecord(state) ? state : {}), [taken.field]: carried }
  storage.setItem(
    key,
    JSON.stringify(later ? { state: step(into), version } : { state: into, version: taken.at }),
  )
}

export function createSavedStore<State>(
  {
    key,
    movedFrom,
    takes,
    version,
    initial,
    read,
    write = (state) => state,
    steps = {},
    recover = { discardedBelow: 1 },
  }: {
    key: string
    movedFrom?: string
    takes?: TakenSave
    version: number
    initial: State
    read: (saved: unknown, current: State, setAside: (part: unknown) => void) => State
    write?: (state: State) => unknown
    steps?: SaveSteps
    recover?: SetAsideRecovery<State>
  },
  { storage = safeLocalStorage(), otherTabs = window, signal }: SavingOptions = {},
): StoreApi<State> {
  if (movedFrom !== undefined) moveSaves(storage, movedFrom, key)
  if (takes !== undefined) takeIn(storage, key, version, steps, takes)
  keepOtherVersion(storage, key, version)
  const setAside = setAsideIn(storage, key, version)
  const store = createStore<State>()(
    persist<State, [], [], unknown>(() => initial, {
      name: key,
      version,
      storage: savesIn(storage),
      partialize: write,
      migrate: (saved, from) => carryForward(saved, from, version, steps),
      merge: (saved, current) => (saved === DISCARDED ? current : read(saved, current, setAside)),
    }),
  )
  recoverSetAside(storage, store, {
    key,
    version,
    initial,
    read,
    write,
    steps,
    setAside,
    recover,
  })
  const reads = (from: number) => from === version || stepsBetween(from, version, steps) !== null
  followOtherTabs(store.persist, { key, reads }, otherTabs, signal)
  return store
}
