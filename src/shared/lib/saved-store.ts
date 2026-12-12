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

export function carryForward(saved: unknown, from: number, to: number, steps: SaveSteps) {
  const between = stepsBetween(from, to, steps)
  return between ? between.reduce((state, step) => step(state), saved) : DISCARDED
}

const waiting = new Map<Storage, Map<string, unknown>>()
const SAVE_AFTER_MS = 150
let flushQueued = false

export function saveNow() {
  flushQueued = false
  for (const [storage, names] of waiting)
    for (const [name, value] of names) saveUnlessNewer(storage, name, value)
  waiting.clear()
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

function queueFlush() {
  if (flushQueued) return
  flushQueued = true
  setTimeout(saveNow, SAVE_AFTER_MS)
}

if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', saveNow)
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') saveNow()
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
      const names = waiting.get(storage) ?? new Map<string, unknown>()
      waiting.set(storage, names.set(name, value))
      queueFlush()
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

export function createSavedStore<State>(
  {
    key,
    version,
    initial,
    read,
    write = (state) => state,
    steps = {},
  }: {
    key: string
    version: number
    initial: State
    read: (saved: unknown, current: State, setAside: (part: unknown) => void) => State
    write?: (state: State) => unknown
    steps?: SaveSteps
  },
  { storage = safeLocalStorage(), otherTabs = window, signal }: SavingOptions = {},
): StoreApi<State> {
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
  const reads = (from: number) => from === version || stepsBetween(from, version, steps) !== null
  followOtherTabs(store.persist, { key, reads }, otherTabs, signal)
  return store
}
