import type { Midi } from '@piano/music'
import type { PedalKind } from '@/shared/lib/schedule'
import { createNoteListeners } from '../note-listeners'
import type { ControlEvent, MidiPort, PedalEvent } from '../types'

export interface PretendKeyboard {
  readonly port: MidiPort
  press(key: Midi): void
  lift(key: Midi): void
  pedal(pedal: PedalKind, down: boolean, device?: string): void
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
  const held = new Map<string, Set<PedalKind>>()
  const deaf = () => () => undefined
  return {
    press: (key) => send(key, true),
    lift: (key) => send(key, false),
    pedal: (pedal, down, device = DEVICE) => {
      const own = held.get(device) ?? new Set()
      held.set(device, own)
      if (down) own.add(pedal)
      else own.delete(pedal)
      for (const listener of pedals) listener({ pedal, down, time: performance.now(), device })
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
      pedalsDown: () => new Set([...held.values()].flatMap((own) => [...own])),
      onStatus: deaf,
      current: () => null,
      configure: () => undefined,
      devices: () => [],
    },
  }
}
