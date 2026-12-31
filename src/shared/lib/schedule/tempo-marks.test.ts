import { expect, it } from 'vitest'
import { TICKS_PER_BEAT } from '@piano/music'
import { tempoWarp } from './tempo-marks'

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
