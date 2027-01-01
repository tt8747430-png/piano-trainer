import type { Midi } from '@piano/music'
import type { PedalKind } from '@/shared/lib/schedule'
import type { ControlEvent, MidiPort, NoteEvent, PedalEvent } from '../types'

export interface PretendKeyboard {
  readonly port: MidiPort
  press(key: Midi): void
  lift(key: Midi): void
  pedal(pedal: PedalKind, down: boolean): void
  step(controller: number): void
}

const DEVICE = 'Pretend keyboard'

export function pretendKeyboard(): PretendKeyboard {
  const listeners = new Set<(event: NoteEvent) => void>()
  const send = (midi: Midi, on: boolean) => {
    for (const listener of listeners)
      listener({ midi, on, velocity: 80, time: performance.now(), device: DEVICE })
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
      onNote: (listener) => {
        listeners.add(listener)
        return () => listeners.delete(listener)
      },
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
