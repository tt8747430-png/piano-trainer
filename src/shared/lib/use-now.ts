import { useSyncExternalStore } from 'react'

const MINUTE = 60_000

function minute(): number {
  return Math.floor(Date.now() / MINUTE) * MINUTE
}

const listeners = new Set<() => void>()
let timer: ReturnType<typeof setInterval> | undefined

function tell(): void {
  listeners.forEach((each) => each())
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  if (timer === undefined) {
    timer = setInterval(tell, MINUTE)
    document.addEventListener('visibilitychange', tell)
  }
  return () => {
    listeners.delete(listener)
    if (listeners.size === 0) {
      clearInterval(timer)
      timer = undefined
      document.removeEventListener('visibilitychange', tell)
    }
  }
}

export function useNow(): number {
  return useSyncExternalStore(subscribe, minute)
}
