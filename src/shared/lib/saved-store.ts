import { persist, type PersistStorage } from 'zustand/middleware'
import { createStore, type StoreApi } from 'zustand/vanilla'
import { followOtherTabs } from './other-tabs'
import { safeLocalStorage, unguarded } from './safe-storage'
import { isRecord, readSave, type StoredSave } from './saved'

export type JoinTabs = (
  key: string,
  mine: StoredSave,
  theirs: StoredSave,
  base: StoredSave,
) => StoredSave

export interface SavingOptions {
  readonly storage?: Storage
  readonly join?: JoinTabs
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

const waiting = new Map<Storage, Map<string, () => void>>()
const SAVE_AFTER_MS = 150

function saveStorage(storage: Storage) {
  const saves = waiting.get(storage)
  waiting.delete(storage)
  for (const save of saves?.values() ?? []) save()
}

export function saveNow() {
  for (const storage of [...waiting.keys()]) saveStorage(storage)
}

const newerSaveSeen = new Set<() => void>()

export function onNewerSave(listener: () => void): () => void {
  newerSaveSeen.add(listener)
  return () => newerSaveSeen.delete(listener)
}

const NEWEST = '.newest'

function keepBesideNewer(storage: Storage, key: string, save: StoredSave) {
  storage.setItem(`${key}.v${save.version}${NEWEST}`, JSON.stringify(save))
  for (const listener of newerSaveSeen) listener()
}

const pageHidden = () => typeof document !== 'undefined' && document.visibilityState === 'hidden'

if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', saveNow)
  document.addEventListener('visibilitychange', () => {
    if (pageHidden()) saveNow()
  })
}

interface TabCopy {
  readonly key: string
  readonly version: number
  readonly steps: SaveSteps
  readonly join: JoinTabs | undefined
  readonly readAgain: () => void
}

function savesIn(
  storage: Storage,
  { key, version, steps, join, readAgain }: TabCopy,
): PersistStorage<unknown> {
  const disk = unguarded(storage)
  let seen: string | null = null
  let unsaved: string | null = null
  const noteDisk = () => {
    const [kept, json] = [disk.getItem(key), storage.getItem(key)]
    seen = kept
    unsaved = json === kept ? null : json
  }
  const diskNow = () => {
    const json = disk.getItem(key)
    if (json !== null && json === unsaved) noteDisk()
    return json
  }
  const put = (save: StoredSave): boolean => {
    const json = JSON.stringify(save)
    storage.setItem(key, json)
    noteDisk()
    return storage.getItem(key) === json
  }
  const stateIn = (json: string | null) => {
    const save = readSave(json)
    return save ? forwardTo(save, version, steps) : {}
  }
  const write = (state: unknown) => {
    const mine = { state, version }
    const json = diskNow()
    const stored = readSave(json)
    if (stored && stored.version > version) {
      keepBesideNewer(storage, key, mine)
      return
    }
    const theirs = stateIn(json)
    if (!join || json === seen || theirs === DISCARDED) {
      put(mine)
      return
    }
    const before = stateIn(seen)
    const base = { state: before === DISCARDED ? {} : before, version }
    if (put(join(key, mine, { state: theirs, version }, base))) readAgain()
  }
  return {
    getItem: () => {
      const queued = waiting.get(storage)
      const save = queued?.get(key)
      queued?.delete(key)
      save?.()
      if (join && diskNow() !== seen && unsaved !== null) {
        const mine = stateIn(unsaved)
        if (mine !== DISCARDED) write(mine)
      }
      noteDisk()
      return readSave(storage.getItem(key))
    },
    setItem: (_key, { state }) => {
      const save = () => write(state)
      const saves = waiting.get(storage)
      if (saves) {
        saves.set(key, save)
        return
      }
      waiting.set(storage, new Map([[key, save]]))
      if (pageHidden()) {
        saveStorage(storage)
        return
      }
      setTimeout(() => saveStorage(storage), SAVE_AFTER_MS)
    },
    removeItem: () => {
      waiting.get(storage)?.delete(key)
      storage.removeItem(key)
      noteDisk()
    },
  }
}

function keepOtherVersion(storage: Storage, key: string, version: number) {
  const json = storage.getItem(key)
  if (json === null) return
  const savedVersion = readSave(json)?.version
  if (savedVersion === version) return
  const aside = `${key}.v${savedVersion ?? 'unknown'}`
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

interface SetAsideRecovery<State> {
  readonly discardedBelow: number
  readonly merge?: (recovered: State, current: State) => State
}

const RECOVERED = '.recovered'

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
    const saved = readSave(json)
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

function joinKeptBeside<State>(
  storage: Storage,
  store: StoreApi<State>,
  {
    key,
    version,
    steps,
    join,
    read,
    write,
  }: {
    key: string
    version: number
    steps: SaveSteps
    join: JoinTabs
    read: (saved: unknown, current: State) => State
    write: (state: State) => unknown
  },
) {
  for (let from = version - 1; from >= 1; from -= 1) {
    const aside = `${key}.v${from}`
    const json = storage.getItem(`${aside}${NEWEST}`)
    const save = readSave(json)
    if (json === null || save === null) continue
    const older = forwardTo(save, version, steps)
    if (older === DISCARDED) continue
    const current = { state: write(store.getState()), version }
    const kept = { state: older, version }
    const before = readSave(storage.getItem(aside))
    const base = before ? forwardTo(before, version, steps) : DISCARDED
    const joined =
      base === DISCARDED
        ? join(key, current, kept, { state: {}, version })
        : join(key, kept, current, { state: base, version })
    store.setState(read(joined.state, store.getState()), true)
    storage.setItem(aside, json)
    storage.removeItem(`${aside}${NEWEST}`)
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

interface TakenSave {
  readonly key: string
  readonly version: number
  readonly steps: SaveSteps
  readonly field: string
  readonly at: number
}

function forwardTo(saved: StoredSave, to: number, steps: SaveSteps) {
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
  const own = readSave(ownJson)
  if (json === null || (own !== null && own.version > version)) return
  const old = readSave(json)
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
  { storage = safeLocalStorage(), join, otherTabs = window, signal }: SavingOptions = {},
): StoreApi<State> {
  if (movedFrom !== undefined) moveSaves(storage, movedFrom, key)
  if (takes !== undefined) takeIn(storage, key, version, steps, takes)
  keepOtherVersion(storage, key, version)
  const setAside = setAsideIn(storage, key, version)
  const readAgain = () => void store.persist.rehydrate()
  const store = createStore<State>()(
    persist<State, [], [], unknown>(() => initial, {
      name: key,
      version,
      storage: savesIn(storage, { key, version, steps, join, readAgain }),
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
  if (join)
    joinKeptBeside(storage, store, {
      key,
      version,
      steps,
      join,
      read: (saved, current) => read(saved, current, setAside),
      write,
    })
  const reads = (from: number) => from === version || stepsBetween(from, version, steps) !== null
  followOtherTabs(store.persist, { key, reads }, otherTabs, signal)
  return store
}
