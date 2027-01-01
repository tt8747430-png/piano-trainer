import { useCallback, useEffect, useRef } from 'react'
import { usePageLeaving } from './use-page-leaving'

export const REST_MS = 800

export function useRestingSave<T>(write: (value: T) => void) {
  const pending = useRef<{ value: T; timer: number } | null>(null)
  const writer = useRef(write)
  useEffect(() => {
    writer.current = write
  })
  const flush = useCallback(() => {
    const waiting = pending.current
    if (!waiting) return
    window.clearTimeout(waiting.timer)
    pending.current = null
    writer.current(waiting.value)
  }, [])
  const save = useCallback(
    (value: T) => {
      if (pending.current) window.clearTimeout(pending.current.timer)
      pending.current = { value, timer: window.setTimeout(flush, REST_MS) }
    },
    [flush],
  )
  const waiting = useCallback(() => pending.current !== null, [])
  useEffect(() => flush, [flush])
  usePageLeaving(flush)
  return { save, flush, waiting }
}
