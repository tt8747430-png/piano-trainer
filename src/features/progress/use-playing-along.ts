import { useEffect } from 'react'
import { useServices } from '@/shared/lib/services'
import { usePracticeClock } from './record-time'

export function usePlayingAlong(playing: boolean): void {
  const { midi } = useServices()
  const { touch } = usePracticeClock(false)
  useEffect(() => {
    if (!playing) return
    return midi?.onNote((event) => {
      if (event.on) touch()
    })
  }, [midi, playing, touch])
}
