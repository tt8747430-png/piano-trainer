import type { Midi } from '@piano/music'
import type { PedalKind } from '@/shared/lib/schedule'
import { createNoteListeners } from '../note-listeners'
import type { ControlEvent, MidiPort, PedalEvent } from '../types'

export interface PretendKeyboard {
  readonly port: MidiPort
  press(key: Midi): void
  lift(key: Midi): void
  pedal(pedal: PedalKind, down: boolean): void
  step(controller: number): void
}

const DEVICE = 'Pretend keyboard'

export function pretendKeyboard(): PretendKeyboard {
  const notes = createNoteListeners()
  const send = (midi: Midi, on: boolean) => {
    notes.emit({ midi, on, velocity: 80, time: performance.now(), device: DEVICE })
  }
  const pedals = new Set<(event: PedalEvent) => void>()
  const controls = new Set<(event: ControlEvent) => void>()
  const deaf = () => () => undefined
  return {
    press: (key) => send(key, true),
    lift: (key) => send(key, false),
    pedal: (pedal, down) => {
      for (const listener of pedals)
        listener({ pedal, down, time: performance.now(), device: DEVICE })
    },
    step: (controller) => {
      for (const value of [127, 0])
        for (const listener of controls) listener({ controller, value, time: performance.now() })
    },
    port: {
      connect: () => Promise.resolve({ state: 'connected', devices: [DEVICE] }),
      disconnect: () => undefined,
      reconnect: () => Promise.resolve(null),
      onNote: notes.add,
      onPedal: (listener) => {
        pedals.add(listener)
        return () => pedals.delete(listener)
      },
      onControl: (listener) => {
        controls.add(listener)
        return () => controls.delete(listener)
      },
      pedalsDown: () => new Set(),
      onStatus: deaf,
      current: () => null,
      configure: () => undefined,
      devices: () => [],
    },
  }
}
