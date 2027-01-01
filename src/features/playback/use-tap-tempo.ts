import { useRef } from 'react'
import { tapTempo } from '@/shared/lib'

export function useTapTempo(): () => number | null {
  const taps = useRef<readonly number[]>([])
  return () => {
    const read = tapTempo(taps.current, performance.now())
    taps.current = read.taps
    return read.bpm
  }
}
