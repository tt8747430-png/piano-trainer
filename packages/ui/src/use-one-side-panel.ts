import { useEffect, useRef } from 'react'

let closeShown: (() => void) | null = null

export function useOneSidePanel(open: boolean, close: () => void) {
  const latest = useRef(close)
  useEffect(() => {
    latest.current = close
  })
  useEffect(() => {
    if (!open) return
    const closeMine = () => latest.current()
    closeShown?.()
    closeShown = closeMine
    return () => {
      if (closeShown === closeMine) closeShown = null
    }
  }, [open])
}
