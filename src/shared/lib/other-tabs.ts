import { isRecord } from './saved'

interface Rehydrates {
  rehydrate(): Promise<void> | void
}

export function followOtherTabs(
  store: Rehydrates,
  { key, version }: { key: string; version: number },
  tabs: EventTarget,
  signal?: AbortSignal,
): void {
  tabs.addEventListener(
    'storage',
    (event) => {
      if (!(event instanceof StorageEvent) || event.key !== key) return
      if (versionOf(event.newValue) === version) void store.rehydrate()
    },
    { signal },
  )
}

function versionOf(json: string | null): number | undefined {
  if (json === null) return undefined
  try {
    const saved: unknown = JSON.parse(json)
    return isRecord(saved) && typeof saved.version === 'number' ? saved.version : undefined
  } catch {
    return undefined
  }
}
