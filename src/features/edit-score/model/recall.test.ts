import { expect, it } from 'vitest'
import { midi, type Midi } from '@piano/music'
import type { MidiPort } from '@/shared/api/midi'
import type { PedalKind } from '@/shared/lib/schedule'
import { startRecall } from './recall'

const DEVICE = 'Stage piano'
const C4 = midi(60)
const PLAN = {
  bars: [{ startTick: 0, beats: 4 }],
  meter: '4/4',
  from: 0,
  tempo: 60,
  room: 100,
  tune: [],
  along: { click: false, tune: false },
  countIn: 0,
} as const

function playing() {
  const notes: Parameters<MidiPort['onNote']>[0][] = []
  const pedals: Parameters<MidiPort['onPedal']>[0][] = []
  const held = new Set<PedalKind>()
  const quiet = () => undefined
  const recall = startRecall(
    { audioTimeAt: (time) => time / 1000 },
    {
      onNote: (listener) => {
        notes.push(listener)
        return quiet
      },
      onPedal: (listener) => {
        pedals.push(listener)
        return quiet
      },
      pedalsDown: () => held,
    },
  )
  const key = (note: Midi, on: boolean, seconds: number) =>
    notes.forEach((hear) =>
      hear({ midi: note, on, velocity: 80, time: seconds * 1000, device: DEVICE }),
    )
  return {
    recall,
    note(from: number, to: number) {
      key(C4, true, from)
      key(C4, false, to)
    },
    pedal(down: boolean, seconds: number) {
      if (down) held.add('sustain')
      else held.delete('sustain')
      pedals.forEach((hear) =>
        hear({ pedal: 'sustain', down, time: seconds * 1000, device: DEVICE }),
      )
    },
  }
}

it('brings back the pedal that was already down at the first note', () => {
  const { recall, note, pedal } = playing()
  pedal(true, 0.5)
  note(1, 2)
  pedal(false, 3)
  expect(recall.take(PLAN)).toMatchObject({
    notes: [{ midi: C4, at: 0, held: 1000 }],
    pedals: [{ pedal: 'sustain', down: 0, up: 2000 }],
  })
})

it('brings back only the last phrase, without a pedal let go before it', () => {
  const { recall, note, pedal } = playing()
  pedal(true, 0.5)
  note(1, 2)
  pedal(false, 3)
  note(10, 11)
  expect(recall.take(PLAN)).toMatchObject({
    notes: [{ midi: C4, at: 0, held: 1000 }],
    pedals: [],
  })
})
