import { midi } from '@piano/music'
import type { PedalKind } from '@/shared/lib/schedule'
import type { MidiMessage } from './types'

const NOTE_OFF = 0x80
const NOTE_ON = 0x90
const CONTROL_CHANGE = 0xb0
const PEDAL_CONTROLLERS: ReadonlyMap<number, PedalKind> = new Map([
  [64, 'sustain'],
  [66, 'sostenuto'],
  [67, 'soft'],
])
const PEDAL_DOWN = 64
const PEDAL_UP = 40
const RESET_CONTROLLERS = 121
const ALL_OFF_CONTROLLERS: ReadonlySet<number> = new Set([120, 123])

export function parseMidiMessage(
  data: ArrayLike<number>,
  time: number,
  down: Pick<ReadonlySet<PedalKind>, 'has'> = new Set(),
): MidiMessage | null {
  if (data.length < 3) return null
  const command = (data[0] ?? 0) & 0xf0
  const first = data[1] ?? -1
  const second = data[2] ?? 0
  if (command === CONTROL_CHANGE) {
    if (ALL_OFF_CONTROLLERS.has(first)) return { kind: 'all-off', time }
    if (first === RESET_CONTROLLERS) return { kind: 'pedals-up', time }
    const pedal = PEDAL_CONTROLLERS.get(first)
    if (!pedal) return { kind: 'control', controller: first, value: second, time }
    return { kind: 'pedal', pedal, down: second >= (down.has(pedal) ? PEDAL_UP : PEDAL_DOWN), time }
  }
  if ((command !== NOTE_ON && command !== NOTE_OFF) || first < 0 || first > 127) return null
  return {
    kind: 'note',
    midi: midi(first),
    on: command === NOTE_ON && second > 0,
    velocity: second,
    time,
  }
}
