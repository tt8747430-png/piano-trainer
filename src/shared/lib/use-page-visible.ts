import { useSyncExternalStore } from 'react'

const visible = () => document.visibilityState === 'visible'

function subscribe(changed: () => void): () => void {
  document.addEventListener('visibilitychange', changed)
  return () => document.removeEventListener('visibilitychange', changed)
}

export const usePageVisible = (): boolean => useSyncExternalStore(subscribe, visible)
