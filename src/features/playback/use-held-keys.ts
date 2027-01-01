import { usePresses } from '@piano/ui/lib'
import { useEffect } from 'react'
import type { Midi } from '@piano/music'
import { useServices } from '@/shared/lib/services'

export function useHeldKeys(): ReadonlySet<Midi> {
  return useMidiKeys(true)
}

export function useKeysDown(): ReadonlySet<Midi> {
  return useMidiKeys(false)
}

function useMidiKeys(underPedal: boolean): ReadonlySet<Midi> {
  const { midi } = useServices()
  const { keys, press, release } = usePresses<Midi>()
  useEffect(() => {
    if (!midi) return
    let sustain = underPedal && midi.pedalsDown().has('sustain')
    const sustained = new Set<Midi>()
    const stopNotes = midi.onNote((event) => {
      if (event.on) {
        sustained.delete(event.midi)
        press(event.midi, event.midi)
      } else if (sustain) sustained.add(event.midi)
      else release(event.midi)
    })
    const stopPedal = midi.onPedal((event) => {
      if (!underPedal || event.pedal !== 'sustain') return
      sustain = midi.pedalsDown().has('sustain')
      if (sustain) return
      for (const key of sustained) release(key)
      sustained.clear()
    })
    return () => {
      stopNotes()
      stopPedal()
    }
  }, [midi, press, release, underPedal])
  return keys
}
