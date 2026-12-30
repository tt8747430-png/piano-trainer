import type { Midi } from '@piano/music'
import type { MidiPort, NoteEvent } from '../types'

export interface PretendKeyboard {
  readonly port: MidiPort
  press(key: Midi): void
  lift(key: Midi): void
}

export function pretendKeyboard(): PretendKeyboard {
  const listeners = new Set<(event: NoteEvent) => void>()
  const send = (midi: Midi, on: boolean) => {
    for (const listener of listeners)
      listener({ midi, on, velocity: 80, time: performance.now(), device: 'Pretend keyboard' })
  }
  const deaf = () => () => undefined
  return {
    press: (key) => send(key, true),
    lift: (key) => send(key, false),
    port: {
      connect: () => Promise.resolve({ state: 'connected', devices: ['Pretend keyboard'] }),
      disconnect: () => undefined,
      reconnect: () => Promise.resolve(null),
      onNote: (listener) => {
        listeners.add(listener)
        return () => listeners.delete(listener)
      },
      onPedal: deaf,
      onControl: deaf,
      pedalsDown: () => new Set(),
      onStatus: deaf,
      current: () => null,
      configure: () => undefined,
      devices: () => [],
    },
  }
}
