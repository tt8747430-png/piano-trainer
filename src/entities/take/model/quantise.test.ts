import { describe, expect, it } from 'vitest'
import { midi, TICKS_PER_BEAT } from '@/shared/lib/music'
import { quantise, quantisePedal } from './quantise'
import type { Take } from './types'

const TEMPO = 60_000_000 / 476_190
const DIVISION = 480
const MS_PER_TICK = 60_000 / TEMPO / DIVISION
const ms = (beats: number) => Math.round(beats * DIVISION) * MS_PER_TICK
const SIXTEENTH = { value: 16, dots: 0 } as const
const PLAIN = { fillGaps: false, graces: false, staccato: false, tenuto: false } as const

const take = (
  notes: readonly (readonly [key: number, at: number, held: number])[],
  pedals: readonly (readonly [down: number, up: number])[] = [],
): Take => ({
  id: 'take-1',
  pieceId: 'import',
  made: 0,
  tempo: TEMPO,
  meter: '4/4',
  fromBar: 1,
  notes: notes.map(([key, at, held]) => ({
    midi: midi(key),
    at: ms(at),
    held: ms(held),
    velocity: 80,
  })),
  pedals: pedals.map(([down, up]) => ({ pedal: 'sustain', down: ms(down), up: ms(up) })),
  length: ms(128),
  bars: [],
})

const written = (played: Take) =>
  quantise(played, SIXTEENTH, PLAIN, true).map(({ midi: key, startTick, durationTicks }) => [
    key,
    startTick / TICKS_PER_BEAT,
    durationTicks / TICKS_PER_BEAT,
  ])

describe('the lengths of played notes', () => {
  it('are the same for the same length held, wherever it starts', () => {
    const starts = Array.from({ length: 400 }, (_, i) => i / 4)
    expect(written(take(starts.map((at, i) => [36 + (i % 40), at, 0.375])))).toEqual(
      starts.map((at, i) => [36 + (i % 40), at, 0.5]),
    )
  })
})

describe('a chord struck a little apart', () => {
  it('starts on one beat', () => {
    const rolled = take([
      [55, 2.483, 0.61],
      [57, 2.531, 0.592],
      [53, 2.583, 0.49],
      [60, 2.627, 0.512],
      [65, 2.681, 0.415],
    ])
    expect(new Set(written(rolled).map(([, at]) => at))).toEqual(new Set([2.5]))
  })

  it('leaves a fast run as it is', () => {
    const run = [0, 0.25, 0.5, 0.75].map((at, i) => [60 + i, at, 0.25] as const)
    expect(written(take(run)).map(([, at]) => at)).toEqual([0, 0.25, 0.5, 0.75])
  })

  it('takes in no more than one hand rolls at once', () => {
    const sweep = Array.from({ length: 16 }, (_, i) => [48 + i, i / 16, 0.0625] as const)
    expect(new Set(written(take(sweep)).map(([, at]) => at)).size).toBeGreaterThan(2)
  })
})

describe('the pedal', () => {
  it('is written only where something sounds', () => {
    const played = take(
      [[60, 4, 1]],
      [
        [1, 1.5],
        [4, 6],
      ],
    )
    expect(quantisePedal(played, SIXTEENTH).map(({ tick }) => tick / TICKS_PER_BEAT)).toEqual([
      4, 6,
    ])
  })
})
