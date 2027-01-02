const PROBE_KEY = '__pt_probe__'

let memory: Storage | null = null

const heldListeners = new Set<(held: boolean) => void>()

let holding = false

export const savesHeld = (): boolean => holding

export function onSavesHeld(listener: (held: boolean) => void): () => void {
  heldListeners.add(listener)
  return () => void heldListeners.delete(listener)
}

interface HeldSave {
  readonly value: string
  readonly over: string | null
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
    return guardedStorage(storage)
  } catch (error) {
    return isFull(error, storage) ? guardedStorage(storage) : (memory ??= createMemoryStorage())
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

export function overSameDisk(storage: Storage, under: Storage): Storage {
  underGuard.set(storage, unguarded(under))
  return storage
}

export function guardedStorage(storage: Storage): Storage {
  const held = new Map<string, HeldSave>()
  const tell = () => {
    holding = held.size > 0
    for (const listener of heldListeners) listener(holding)
  }
  const read = (key: string) => {
    try {
      return storage.getItem(key)
    } catch {
      return null
    }
  }
  const heldFor = (key: string) => {
    const save = held.get(key)
    if (save && read(key) !== save.over) held.delete(key)
    return held.get(key)
  }
  const writeHeld = () => {
    for (const key of [...held.keys()]) {
      const save = heldFor(key)
      if (!save) continue
      try {
        storage.setItem(key, save.value)
        held.delete(key)
      } catch {}
    }
    if (holding && held.size === 0) tell()
  }
  const guard: Storage = {
    get length() {
      return storage.length
    },
    clear: () => {
      held.clear()
      try {
        storage.clear()
      } catch {}
    },
    getItem: (key) => heldFor(key)?.value ?? read(key),
    key: (index) => {
      try {
        return storage.key(index)
      } catch {
        return null
      }
    },
    removeItem: (key) => {
      held.delete(key)
      try {
        storage.removeItem(key)
      } catch {}
      writeHeld()
    },
    setItem: (key, value) => {
      try {
        storage.setItem(key, value)
        held.delete(key)
        writeHeld()
      } catch {
        held.set(key, { value, over: read(key) })
        tell()
      }
    },
  }
  underGuard.set(guard, storage)
  return guard
}
