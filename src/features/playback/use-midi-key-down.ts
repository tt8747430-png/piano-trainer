import { useEffect, useEffectEvent } from 'react'
import type { Midi } from '@piano/music'
import { useServices } from '@/shared/lib/services'

export function useMidiKeyDown(onKey: (key: Midi, time: number) => void): void {
  const { midi } = useServices()
  const keyDown = useEffectEvent(onKey)
  useEffect(
    () =>
      midi?.onNote((event) => {
        if (event.on) keyDown(event.midi, event.time)
      }),
    [midi],
  )
}
