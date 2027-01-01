import { SLOT_HOOK, useLatestCallback } from '@piano/ui/lib'
import { useEffect, useLayoutEffect, useRef } from 'react'

const SHEET = SLOT_HOOK.is('sheet-system')

export function useWriteOnLeave(write: () => void): () => void {
  const closed = useRef(false)
  const last = useLatestCallback(write)
  useLayoutEffect(() => {
    closed.current = false
    return () => {
      if (!closed.current) last()
    }
  }, [last])
  useEffect(() => {
    const beforeTheCaretMoves = ({ target }: PointerEvent) => {
      if (!closed.current && target instanceof Element && target.closest(SHEET)) last()
    }
    window.addEventListener('pointerdown', beforeTheCaretMoves, { capture: true })
    return () => window.removeEventListener('pointerdown', beforeTheCaretMoves, { capture: true })
  }, [last])
  return () => {
    closed.current = true
  }
}
