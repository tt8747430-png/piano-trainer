import { useEffect, useState } from 'react'
import { SILENCE_COUNTED_S } from '@/entities/progress'

export function useAtTheKeys(running: boolean, waiting: boolean, touched: string): boolean {
  const [quietAfter, setQuietAfter] = useState<string | null>(null)
  useEffect(() => {
    if (!waiting) return
    const timer = setTimeout(() => setQuietAfter(touched), SILENCE_COUNTED_S * 1000)
    return () => {
      clearTimeout(timer)
      setQuietAfter(null)
    }
  }, [waiting, touched])
  return running || (waiting && quietAfter !== touched)
}
