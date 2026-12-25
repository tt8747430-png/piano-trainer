import { useLayoutEffect, useRef } from 'react'
import { useLatestCallback } from '@/shared/lib'

export function useWriteOnLeave(write: () => void): () => void {
  const closed = useRef(false)
  const last = useLatestCallback(write)
  useLayoutEffect(() => {
    closed.current = false
    return () => {
      if (!closed.current) last()
    }
  }, [last])
  return () => {
    closed.current = true
  }
}
