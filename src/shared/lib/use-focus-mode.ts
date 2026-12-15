import { useSyncExternalStore } from 'react'

let on = false
const listeners = new Set<() => void>()

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useFocusMode(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => on,
    () => false,
  )
}

export function setFocusMode(next: boolean): void {
  if (next === on) return
  on = next
  for (const listener of listeners) listener()
}
