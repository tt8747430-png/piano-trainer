import type { Midi } from '@piano/music'
import type { ControlEvent, MidiPort, NoteEvent } from '../types'

export interface PretendKeyboard {
  readonly port: MidiPort
  press(key: Midi): void
  lift(key: Midi): void
  step(controller: number): void
}

export function pretendKeyboard(): PretendKeyboard {
  const listeners = new Set<(event: NoteEvent) => void>()
  const send = (midi: Midi, on: boolean) => {
    for (const listener of listeners)
      listener({ midi, on, velocity: 80, time: performance.now(), device: 'Pretend keyboard' })
  }
  const controls = new Set<(event: ControlEvent) => void>()
  const deaf = () => () => undefined
  return {
    press: (key) => send(key, true),
    lift: (key) => send(key, false),
    step: (controller) => {
      for (const value of [127, 0])
        for (const listener of controls) listener({ controller, value, time: performance.now() })
    },
    port: {
      connect: () => Promise.resolve({ state: 'connected', devices: ['Pretend keyboard'] }),
      disconnect: () => undefined,
      reconnect: () => Promise.resolve(null),
      onNote: (listener) => {
        listeners.add(listener)
        return () => listeners.delete(listener)
      },
      onPedal: deaf,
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
