import { useEffect } from 'react'

export function useWakeLock(active = true): void {
  useEffect(() => {
    if (!active || !('wakeLock' in navigator)) return
    let lock: WakeLockSentinel | null = null
    let asking = false
    let gone = false
    const ask = () => {
      if (asking || document.visibilityState !== 'visible') return
      asking = true
      navigator.wakeLock.request('screen').then(
        (granted) => {
          asking = false
          if (gone) void granted.release()
          else lock = granted
        },
        () => {
          asking = false
        },
      )
    }
    const onShow = () => {
      if (lock === null || lock.released) ask()
    }
    ask()
    document.addEventListener('visibilitychange', onShow)
    return () => {
      gone = true
      document.removeEventListener('visibilitychange', onShow)
      void lock?.release()
    }
  }, [active])
}
