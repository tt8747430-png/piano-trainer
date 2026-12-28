import type { KeyMark, ShownKeys } from '@piano/ui/music'
import { withFingers } from './marks'
import {
  INTERVALS,
  midi,
  midiOf,
  note,
  spellAbove,
  spellsAbove,
  TICKS_PER_BEAT,
  type IntervalName,
  type Midi,
  type SpelledNote,
} from '@piano/music'
import type { TimedMusic } from '@piano/music/notation'

const LOWER_OCTAVE = 4
const HALF_NOTE = 2 * TICKS_PER_BEAT

interface IntervalExample {
  readonly low: Midi
  readonly high: Midi
  readonly shown: ShownKeys
  readonly music: TimedMusic
}

const lowerMark = (root: SpelledNote): KeyMark => ({ tone: 'tonic', label: root })

export const writesInterval = (root: SpelledNote, name: IntervalName): boolean =>
  spellsAbove(root, INTERVALS[name])

export function intervalExample(root: SpelledNote, name: IntervalName): IntervalExample {
  const interval = INTERVALS[name]
  const upper = spellAbove(root, interval)
  const low = midiOf(root, LOWER_OCTAVE)
  const high = midi(low + interval.semitones)
  const marks = new Map<Midi, KeyMark>([
    [high, { tone: 'scale', label: upper }],
    [low, lowerMark(root)],
  ])
  return {
    low,
    high,
    shown: { keys: high === low ? [low] : [low, high], marks: withFingers(marks) },
    music: {
      key: { tonic: note('C'), minor: false },
      meter: '4/4',
      bars: [{ startTick: 0, beats: 4 }],
      notes: [
        { midi: low, spelled: root, hand: 'rh', startTick: 0, durationTicks: HALF_NOTE },
        {
          midi: high,
          spelled: upper,
          hand: 'rh',
          startTick: HALF_NOTE,
          durationTicks: HALF_NOTE,
        },
      ],
      chords: [],
    },
  }
}

export function tonesText(semitones: number): string {
  const whole = Math.floor(semitones / 2)
  if (semitones % 2 === 0) return String(whole)
  return whole === 0 ? '½' : `${whole}½`
}
