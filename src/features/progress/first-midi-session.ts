import { useEffect } from 'react'
import { useProgressStoreApi } from '@/entities/progress'
import { useServices } from '@/shared/lib/services'
import { recordFirst } from './record-time'

const MIDI_SESSION_MS = 60_000

const SESSION_BREAK_MS = 5 * 60_000

export function useFirstMidiSession(now: () => number = Date.now): void {
  const { midi } = useServices()
  const progress = useProgressStoreApi()
  useEffect(() => {
    if (!midi || progress.getState().firsts.midi) return
    let started: number | null = null
    let last = 0
    return midi.onNote((event) => {
      if (!event.on) return
      const at = now()
      if (started === null || at - last > SESSION_BREAK_MS) started = at
      last = at
      if (at - started >= MIDI_SESSION_MS) recordFirst(progress, 'midi', new Date(at))
    }, 'always')
  }, [midi, progress, now])
}
