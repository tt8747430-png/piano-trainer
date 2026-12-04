import { useRef, useState } from 'react'
import { tapTempo } from '@/shared/lib'

export function useTapTempo(): { readonly bpm: number | null; tap(): number | null } {
  const taps = useRef<readonly number[]>([])
  const [bpm, setBpm] = useState<number | null>(null)
  return {
    bpm,
    tap() {
      const read = tapTempo(taps.current, performance.now())
      taps.current = read.taps
      if (read.bpm !== null) setBpm(read.bpm)
      return read.bpm
    },
  }
}
