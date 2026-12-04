import { useEffect, useEffectEvent } from 'react'
import { selectMidi, useSettings } from '@/entities/settings'
import type { Midi } from '@/shared/lib/music'
import { touchVelocity } from '@/shared/lib/schedule'
import { useServices } from '@/shared/lib/services'

export function useMidiSync(): void {
  const { audio, midi } = useServices()
  const { device, octaveShift, pedal, sound, touch, throughPiano } = useSettings(selectMidi)

  useEffect(() => {
    midi?.configure({ device, octaveShift, reversedPedal: pedal === 'reversed' })
  }, [midi, device, octaveShift, pedal])

  useEffect(() => midi?.onPedal((event) => audio.pedal(event.pedal, event.down)), [midi, audio])

  useEffect(() => {
    if (!midi || !throughPiano) return
    const route = () => audio.notesTo(midi.noteOutput())
    route()
    const stop = midi.onStatus(route)
    return () => {
      stop()
      audio.notesTo(null)
    }
  }, [midi, audio, throughPiano, device])

  const heard = useEffectEvent((velocity: number) => touchVelocity(velocity, touch))
  useEffect(() => {
    if (!midi || !sound) return
    const sounded = new Map<Midi, number>()
    const stop = midi.onNote((event) => {
      const held = sounded.get(event.midi) ?? 0
      if (event.on) {
        sounded.set(event.midi, held + 1)
        audio.press(event.midi, heard(event.velocity))
        return
      }
      if (held === 0) return
      if (held === 1) sounded.delete(event.midi)
      else sounded.set(event.midi, held - 1)
      audio.release(event.midi)
    })
    return () => {
      stop()
      for (const [key, held] of sounded) for (let i = 0; i < held; i++) audio.release(key)
    }
  }, [midi, audio, sound])
}
