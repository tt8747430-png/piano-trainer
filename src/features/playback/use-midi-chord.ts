import { useEffect, useEffectEvent } from 'react'
import type { Midi } from '@piano/music'
import { useServices } from '@/shared/lib/services'

export function useMidiChord(onChord: (keys: readonly Midi[]) => void): void {
  const { midi } = useServices()
  const played = useEffectEvent(onChord)
  useEffect(() => {
    const held = new Set<Midi>()
    const together = new Set<Midi>()
    return midi?.onNote((event) => {
      if (event.on) {
        held.add(event.midi)
        together.add(event.midi)
        return
      }
      held.delete(event.midi)
      if (held.size > 0 || together.size === 0) return
      const keys = [...together]
      together.clear()
      played(keys)
    })
  }, [midi])
}
