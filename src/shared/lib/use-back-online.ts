import { useEffect } from 'react'

export function useBackOnline(waiting: boolean, readAgain: () => void): void {
  useEffect(() => {
    if (!waiting) return
    window.addEventListener('online', readAgain)
    return () => window.removeEventListener('online', readAgain)
  }, [waiting, readAgain])
}
