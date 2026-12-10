import { persist, type PersistStorage } from 'zustand/middleware'
import { createStore, type StoreApi } from 'zustand/vanilla'
import { followOtherTabs } from './other-tabs'
import { safeLocalStorage } from './safe-storage'
import { isRecord } from './saved'

export interface SavingOptions {
  readonly storage?: Storage
  readonly otherTabs?: EventTarget
  readonly signal?: AbortSignal
}

const DISCARDED = Symbol('discarded')

const waiting = new Map<Storage, Map<string, unknown>>()
const SAVE_AFTER_MS = 150
let flushQueued = false

export function saveNow() {
  flushQueued = false
  for (const [storage, names] of waiting)
    for (const [name, value] of names) storage.setItem(name, JSON.stringify(value))
  waiting.clear()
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

export function createSavedStore<State>(
  {
    key,
    version,
    initial,
    read,
    write = (state) => state,
  }: {
    key: string
    version: number
    initial: State
    read: (saved: unknown, current: State) => State
    write?: (state: State) => unknown
  },
  { storage = safeLocalStorage(), otherTabs = window, signal }: SavingOptions = {},
): StoreApi<State> {
  keepOtherVersion(storage, key, version)
  const store = createStore<State>()(
    persist<State, [], [], unknown>(() => initial, {
      name: key,
      version,
      storage: savesIn(storage),
      partialize: write,
      migrate: () => DISCARDED,
      merge: (saved, current) => (saved === DISCARDED ? current : read(saved, current)),
    }),
  )
  followOtherTabs(store.persist, { key, version }, otherTabs, signal)
  return store
}
