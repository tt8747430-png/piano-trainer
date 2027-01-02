import { expect, it } from 'vitest'
import { C_MAJOR, midi, TICKS_PER_BEAT, type TupletRatio } from '@piano/music'
import { notate } from './notate'

const EIGHTH = TICKS_PER_BEAT / 2

it.each<[string, TupletRatio, number]>([
  ['5:3 of eighths', { num: 5, numbase: 3, unit: 8 }, 3 * EIGHTH],
  ['4:3 of eighths', { num: 4, numbase: 3, unit: 8 }, 3 * EIGHTH],
  ['10:8 of 32nds', { num: 10, numbase: 8, unit: 32 }, 2 * EIGHTH],
])('a tuplet of %s that starts with a rest keeps its ratio', (_what, ratio, ticks) => {
  const step = ticks / ratio.num
  const score = notate({
    key: C_MAJOR,
    meter: '4/4',
    bars: [{ startTick: 0, beats: 4 }],
    notes: Array.from({ length: ratio.num - 1 }, (_, i) => ({
      midi: midi(72),
      spelled: { letter: 'C' as const, accidental: 0 as const },
      hand: 'rh' as const,
      startTick: (i + 1) * step,
      durationTicks: step,
    })),
    rests: [{ hand: 'rh', startTick: 0, durationTicks: step, marks: { ratio } }],
    chords: [],
  })
  const events = score.measures[0]?.staves.treble?.[0]?.events.slice(0, ratio.num) ?? []
  expect(events.map(({ tick, duration }) => [tick, duration.value, duration.tuplet])).toEqual(
    Array.from({ length: ratio.num }, (_, i) => [
      i * step,
      ratio.unit,
      { num: ratio.num, numbase: ratio.numbase },
    ]),
  )
})
