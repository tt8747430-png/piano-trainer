import type { WatchChanges } from './say'
import { useCallback, useEffect, useRef } from 'react'

export function useUntilLeft(): WatchChanges {
  const waiting = useRef(new Set<() => void>())
  useEffect(() => {
    const left = waiting.current
    return () => {
      for (const leave of left) leave()
    }
  }, [])
  return useCallback((leave) => {
    waiting.current.add(leave)
    return () => waiting.current.delete(leave)
  }, [])
}
