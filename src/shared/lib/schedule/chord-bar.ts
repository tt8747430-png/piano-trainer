import {
  note,
  TICKS_PER_BEAT,
  type ChordFingers,
  type Finger,
  type Hand,
  type PlacedChord,
  type PlacedTone,
} from '@piano/music'
import type { TimedMusic, TimedNote } from '@piano/music/notation'

const WHOLE_BAR = 4 * TICKS_PER_BEAT

const held =
  (hand: Hand, fingers: readonly Finger[] | undefined, alone: boolean, startTick: number) =>
  ({ midi, tone }: PlacedTone, at: number): TimedNote => {
    const finger = fingers?.[at]
    return {
      midi,
      spelled: tone.note,
      role: tone.role,
      ...(alone ? { hand: 'staff' as const, staff: 0 } : { hand }),
      startTick,
      durationTicks: WHOLE_BAR,
      ...(finger === undefined ? {} : { finger }),
    }
  }

export interface BarChord {
  readonly placed: PlacedChord
  readonly fingers?: ChordFingers
}

export function chordBars(chords: readonly BarChord[]): TimedMusic {
  const rightAlone = chords.every(({ placed }) => placed.lh.length === 0)
  const leftAlone = !rightAlone && chords.every(({ placed }) => placed.rh.length === 0)
  const clef = rightAlone ? 'treble' : leftAlone ? 'bass' : null
  return {
    key: { tonic: note('C'), minor: false },
    meter: '4/4',
    timeHidden: true,
    bars: chords.map((_, i) => ({ startTick: i * WHOLE_BAR, beats: 4 })),
    notes: chords.flatMap(({ placed, fingers }, i) => [
      ...placed.lh.map(held('lh', fingers?.lh, leftAlone, i * WHOLE_BAR)),
      ...placed.rh.map(held('rh', fingers?.rh, rightAlone, i * WHOLE_BAR)),
    ]),
    chords: [],
    ...(clef ? { staves: [{ clef }], piano: false } : {}),
  }
}
