import type { StaffNote } from '@/entities/progress'
import { C_MAJOR, letterAt, midiOf, TICKS_PER_BEAT } from '@/shared/lib/music'
import { notate, type Score } from '@/shared/lib/notation'

const BEATS = 4
const BAR = BEATS * TICKS_PER_BEAT
const MIDDLE_OCTAVE = 4
const LETTERS_IN_OCTAVE = 7

export function runScore(chords: readonly (readonly StaffNote[])[]): Score {
  return notate({
    key: C_MAJOR,
    meter: '4/4',
    timeHidden: true,
    bars: chords.map((_, bar) => ({ startTick: bar * BAR, beats: BEATS })),
    notes: chords.flatMap((chord, bar) =>
      chord.map(({ step, accidental }) => {
        const spelled = { letter: letterAt(step), accidental }
        return {
          midi: midiOf(spelled, MIDDLE_OCTAVE + Math.floor(step / LETTERS_IN_OCTAVE)),
          spelled,
          hand: 'staff' as const,
          staff: 0,
          startTick: bar * BAR,
          durationTicks: BAR,
        }
      }),
    ),
    chords: [],
    staves: [{ clef: 'treble' }],
    piano: false,
  })
}
