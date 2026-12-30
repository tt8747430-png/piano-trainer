import { useEffect, useEffectEvent } from 'react'

export function useClosesOnBack(open: boolean, close: () => void) {
  const leave = useEffectEvent(close)
  useEffect(() => {
    if (!open) return
    const left = () => leave()
    window.addEventListener('popstate', left)
    return () => window.removeEventListener('popstate', left)
  }, [open])
}
