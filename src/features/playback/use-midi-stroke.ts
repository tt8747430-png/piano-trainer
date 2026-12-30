import { useEffect, useEffectEvent } from 'react'
import type { Midi } from '@piano/music'
import { useServices } from '@/shared/lib/services'

export function useMidiStroke(onKey: (key: Midi, held: ReadonlySet<Midi>) => void): void {
  const { midi } = useServices()
  const struck = useEffectEvent(onKey)
  useEffect(() => {
    const held = new Set<Midi>()
    return midi?.onNote((event) => {
      if (!event.on) {
        held.delete(event.midi)
        return
      }
      held.add(event.midi)
      struck(event.midi, new Set(held))
    })
  }, [midi])
}
