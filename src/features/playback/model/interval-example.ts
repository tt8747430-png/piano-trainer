import {
  INTERVALS,
  midi,
  midiOf,
  note,
  printedNote,
  spellAbove,
  spellsAbove,
  TICKS_PER_BEAT,
  type IntervalName,
  type Midi,
  type SpelledNote,
} from '@/shared/lib/music'
import type { TimedMusic } from '@/shared/lib/notation'
import type { KeyMark, ShownKeys } from '@/shared/ui'

const LOWER_OCTAVE = 4
const HALF_NOTE = 2 * TICKS_PER_BEAT

interface IntervalExample {
  readonly low: Midi
  readonly high: Midi
  readonly shown: ShownKeys
  readonly music: TimedMusic
}

const lowerMark = (root: SpelledNote): KeyMark => ({ tone: 'root', label: printedNote(root) })

export function intervalRoot(root: SpelledNote): ShownKeys {
  const low = midiOf(root, LOWER_OCTAVE)
  return { keys: [low], marks: new Map([[low, lowerMark(root)]]) }
}

export const writesInterval = (root: SpelledNote, name: IntervalName): boolean =>
  spellsAbove(root, INTERVALS[name])

export function intervalExample(root: SpelledNote, name: IntervalName): IntervalExample {
  const interval = INTERVALS[name]
  const upper = spellAbove(root, interval)
  const low = midiOf(root, LOWER_OCTAVE)
  const high = midi(low + interval.semitones)
  const marks = new Map<Midi, KeyMark>([
    [high, { tone: '5th', label: printedNote(upper) }],
    [low, lowerMark(root)],
  ])
  return {
    low,
    high,
    shown: { keys: high === low ? [low] : [low, high], marks },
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
