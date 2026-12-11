import { useEffect, useMemo, useRef } from 'react'
import type { Midi } from '@/shared/lib/music'
import { HAND_VELOCITY } from '@/shared/lib/schedule'
import { useServices } from './use-services'

interface HandVoice {
  down(key: Midi, plays: readonly Midi[], velocity?: number): void
  up(key: Midi): void
}

export function useLiveVoice(): HandVoice {
  const { audio } = useServices()
  const presses = useRef(new Map<Midi, (readonly Midi[])[]>())

  useEffect(() => {
    const pressed = presses.current
    return () => {
      for (const played of pressed.values())
        for (const keys of played) for (const key of keys) audio.release(key)
      pressed.clear()
    }
  }, [audio])

  return useMemo(
    () => ({
      down(key, plays, velocity = HAND_VELOCITY) {
        void audio.unlock()
        presses.current.set(key, [...(presses.current.get(key) ?? []), plays])
        for (const played of plays) audio.press(played, velocity)
      },
      up(key) {
        const [played, ...later] = presses.current.get(key) ?? []
        if (!played) return
        if (later.length === 0) presses.current.delete(key)
        else presses.current.set(key, later)
        for (const letGo of played) audio.release(letGo)
      },
    }),
    [audio],
  )
}
