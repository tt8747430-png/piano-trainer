import { isRecord } from './saved'

interface Rehydrates {
  rehydrate(): Promise<void> | void
}

let arrived = 0
const arrivals = new Set<() => void>()

export const savesArrived = (): number => arrived

export function onSaveArrived(listener: () => void): () => void {
  arrivals.add(listener)
  return () => arrivals.delete(listener)
}

export function followOtherTabs(
  store: Rehydrates,
  { key, reads }: { key: string; reads: (version: number) => boolean },
  tabs: EventTarget,
  signal?: AbortSignal,
): void {
  tabs.addEventListener(
    'storage',
    (event) => {
      if (!(event instanceof StorageEvent) || event.key !== key) return
      const version = versionOf(event.newValue)
      if (version === undefined || !reads(version)) return
      void store.rehydrate()
      arrived += 1
      for (const listener of arrivals) listener()
    },
    { signal },
  )
}

export function versionOf(json: string | null): number | undefined {
  if (json === null) return undefined
  try {
    const saved: unknown = JSON.parse(json)
    return isRecord(saved) && typeof saved.version === 'number' ? saved.version : undefined
  } catch {
    return undefined
  }
}
