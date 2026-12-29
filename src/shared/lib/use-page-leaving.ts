import { useEffect, useEffectEvent } from 'react'

export function usePageLeaving(leaving: (event: Event) => void) {
  const leave = useEffectEvent(leaving)
  useEffect(() => {
    const stop = new AbortController()
    const options = { capture: true, signal: stop.signal }
    window.addEventListener('beforeunload', (event) => leave(event), options)
    window.addEventListener('pagehide', (event) => leave(event), options)
    window.addEventListener(
      'visibilitychange',
      (event) => {
        if (document.visibilityState === 'hidden') leave(event)
      },
      options,
    )
    return () => stop.abort()
  }, [])
}
