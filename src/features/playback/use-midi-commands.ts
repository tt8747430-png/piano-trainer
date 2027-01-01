import { useEffect, useEffectEvent, useState } from 'react'
import {
  MIDI_COMMANDS,
  selectMidi,
  useSettingsStoreApi,
  type MidiCommand,
} from '@/entities/settings'
import { useServices } from '@/shared/lib/services'

const PRESSED = 64

const learners = new Set<MidiCommand>()

export function useMidiCommands(handlers: Partial<Record<MidiCommand, () => void>>): void {
  const { midi } = useServices()
  const settings = useSettingsStoreApi()
  const run = useEffectEvent((controller: number) => {
    if (learners.size > 0) return
    const { commands } = selectMidi(settings.getState())
    for (const command of MIDI_COMMANDS) if (commands[command] === controller) handlers[command]?.()
  })
  useEffect(() => {
    const down = new Set<number>()
    return midi?.onControl(({ controller, value }) => {
      if (value < PRESSED) {
        down.delete(controller)
        return
      }
      if (down.has(controller)) return
      down.add(controller)
      run(controller)
    })
  }, [midi])
}

export function useMidiLearn(onLearn: (command: MidiCommand, controller: number) => void): {
  readonly learning: MidiCommand | null
  readonly setLearning: (command: MidiCommand | null) => void
} {
  const { midi } = useServices()
  const [learning, setLearning] = useState<MidiCommand | null>(null)
  const learn = useEffectEvent(onLearn)
  useEffect(() => {
    if (!learning) return
    learners.add(learning)
    const quiet = midi?.onControl(({ controller, value }) => {
      if (value < PRESSED) return
      learn(learning, controller)
      setLearning(null)
    })
    return () => {
      learners.delete(learning)
      quiet?.()
    }
  }, [midi, learning])
  return { learning, setLearning }
}
