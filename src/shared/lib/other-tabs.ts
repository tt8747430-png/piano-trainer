import { readSave } from './saved'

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
      const version = readSave(event.newValue)?.version
      if (version === undefined || !reads(version)) return
      void store.rehydrate()
      arrived += 1
      for (const listener of arrivals) listener()
    },
    { signal },
  )
}
