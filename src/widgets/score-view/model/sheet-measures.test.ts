import { expect, it } from 'vitest'
import { midi, TICKS_PER_BEAT } from '@piano/music'
import { notate, type StaffId } from '@piano/music/notation'
import { systemRoom } from './sheet-measures'

const score = notate({
  key: { tonic: { letter: 'C', accidental: 0 }, minor: false },
  meter: '4/4',
  bars: [{ startTick: 0, beats: 4 }],
  notes: [
    {
      midi: midi(72),
      spelled: { letter: 'C', accidental: 0 },
      hand: 'rh',
      startTick: 0,
      durationTicks: 4 * TICKS_PER_BEAT,
    },
    ...Array.from({ length: 16 }, (_, at) => ({
      midi: midi(48),
      spelled: { letter: 'C', accidental: 0 } as const,
      hand: 'lh' as const,
      startTick: (at * TICKS_PER_BEAT) / 4,
      durationTicks: TICKS_PER_BEAT / 4,
    })),
  ],
  chords: [],
})

const widthOf = (staves: readonly StaffId[]) =>
  systemRoom(score, {
    staves,
    width: 800,
    scale: 1,
    chordSymbols: true,
    labels: {},
    spreads: undefined,
    leastChord: 0,
  }).widths[0]

it('gives a bar only the width its shown staves need', () => {
  expect(widthOf(['treble'])).toBeLessThan(widthOf(['treble', 'bass']) ?? 0)
})
