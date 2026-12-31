import { expect, it } from 'vitest'
import { TICKS_PER_BEAT } from '@piano/music'
import { tempoSteps, tempoWarp } from './tempo-marks'

const note = (from: number, beats: number) => ({
  startTick: from * TICKS_PER_BEAT,
  durationTicks: beats * TICKS_PER_BEAT,
  marks: { articulations: ['fermata' as const] },
})

it('holds a fermata over a long note only where the last note under it begins', () => {
  const melody = [note(3, 1)]
  const withBass = [note(0, 4), ...melody]
  for (const beat of [1, 3, 4])
    expect(tempoWarp(withBass)(beat * TICKS_PER_BEAT)).toBe(
      tempoWarp(melody)(beat * TICKS_PER_BEAT),
    )
})

const BARS = [0, 4, 8].map((beat) => ({ startTick: beat * TICKS_PER_BEAT }))

it('holds a fermata on a note tied over a bar line only from its last notehead', () => {
  const at = tempoWarp([note(2, 4)], BARS)
  const beats = [2, 4, 6].map((beat) => at(beat * TICKS_PER_BEAT) / TICKS_PER_BEAT)
  expect(beats[0]).toBe(2)
  expect(beats[1]).toBe(4)
  expect(beats[2]).toBeCloseTo(7)
})

it('takes the tempo up again after a long fermata in an exported file', () => {
  expect(tempoSteps([note(0, 4)], BARS)).toEqual([
    { tick: 0, factor: 1 / 1.5 },
    { tick: 4 * TICKS_PER_BEAT, factor: 1 },
  ])
})
