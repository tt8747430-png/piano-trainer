const PROBE_KEY = '__pt_probe__'

let memory: Storage | null = null

const failedWrites = new Set<() => void>()

export function onFailedWrite(listener: () => void): () => void {
  failedWrites.add(listener)
  return () => void failedWrites.delete(listener)
}

let chosen: Storage | null = null

const isFull = (error: unknown, storage: Storage): boolean =>
  error instanceof DOMException && error.name === 'QuotaExceededError' && storage.length > 0

function chooseStorage(): Storage {
  let storage: Storage
  try {
    storage = window.localStorage
  } catch {
    return (memory ??= createMemoryStorage())
  }
  try {
    storage.setItem(PROBE_KEY, PROBE_KEY)
    storage.removeItem(PROBE_KEY)
    return guarded(storage)
  } catch (error) {
    return isFull(error, storage) ? guarded(storage) : (memory ??= createMemoryStorage())
  }
}

export function safeLocalStorage(): Storage {
  return (chosen ??= chooseStorage())
}

export const keepsSaves = (storage: Storage): boolean => storage !== memory

export function createMemoryStorage(): Storage {
  const items = new Map<string, string>()
  return {
    get length() {
      return items.size
    },
    clear: () => items.clear(),
    getItem: (key) => items.get(key) ?? null,
    key: (index) => [...items.keys()][index] ?? null,
    removeItem: (key) => {
      items.delete(key)
    },
    setItem: (key, value) => {
      items.set(key, String(value))
    },
  }
}

const underGuard = new WeakMap<Storage, Storage>()

export const unguarded = (storage: Storage): Storage => underGuard.get(storage) ?? storage

function guarded(storage: Storage): Storage {
  const guard: Storage = {
    get length() {
      return storage.length
    },
    clear: () => {
      try {
        storage.clear()
      } catch {}
    },
    getItem: (key) => {
      try {
        return storage.getItem(key)
      } catch {
        return null
      }
    },
    key: (index) => {
      try {
        return storage.key(index)
      } catch {
        return null
      }
    },
    removeItem: (key) => {
      try {
        storage.removeItem(key)
      } catch {}
    },
    setItem: (key, value) => {
      try {
        storage.setItem(key, value)
      } catch {
        for (const listener of failedWrites) listener()
      }
    },
  }
  underGuard.set(guard, storage)
  return guard
}
