import {
  accidentalSign,
  isAccidental,
  letterAt,
  letterIndex,
  naturalPitch,
  pitchClassOf,
  plainSemitones,
  plainSpelling,
  type Letter,
  type SpelledNote,
} from './note'
import { pitchClass, type PitchClass } from './pitch'

export interface Interval {
  readonly steps: number
  readonly semitones: number
}

export interface LabelledInterval extends Interval {
  readonly degree: string
}

function degreeLabel(steps: number, semitones: number): string {
  const simple = plainSemitones(steps % 7)
  const octaves =
    steps >= 7 ? Math.floor(steps / 7) : Math.max(0, Math.round((semitones - simple) / 12))
  const plain = simple + octaves * 12
  const sign = accidentalSign(semitones - plain)
  if (sign === undefined) throw new RangeError(`${semitones} semitones is no ${steps}-step degree`)
  return `${sign}${(steps % 7) + 1 + octaves * 7}`
}

export const labelled = (steps: number, semitones: number): LabelledInterval => ({
  steps,
  semitones,
  degree: degreeLabel(steps, semitones),
})

export const intervalNumber = ({ degree }: Pick<LabelledInterval, 'degree'>): number =>
  Number(degree.replace(/\D/g, ''))

export const INTERVALS = {
  r: labelled(0, 0),
  m2: labelled(1, 1),
  M2: labelled(1, 2),
  A2: labelled(1, 3),
  m3: labelled(2, 3),
  M3: labelled(2, 4),
  P4: labelled(3, 5),
  A4: labelled(3, 6),
  d5: labelled(4, 6),
  P5: labelled(4, 7),
  A5: labelled(4, 8),
  m6: labelled(5, 8),
  M6: labelled(5, 9),
  d7: labelled(6, 9),
  m7: labelled(6, 10),
  M7: labelled(6, 11),
  P8: labelled(0, 12),
  m9: labelled(1, 13),
  M9: labelled(1, 14),
  A9: labelled(1, 15),
  m10: labelled(2, 15),
  M10: labelled(2, 16),
  P11: labelled(3, 17),
  A11: labelled(3, 18),
  d12: labelled(4, 18),
  P12: labelled(4, 19),
  m13: labelled(5, 20),
  M13: labelled(5, 21),
  m14: labelled(6, 22),
  M14: labelled(6, 23),
  P15: labelled(0, 24),
} as const satisfies Record<string, LabelledInterval>
export type IntervalName = keyof typeof INTERVALS

export const isIntervalName = (value: string): value is IntervalName =>
  Object.hasOwn(INTERVALS, value)

function spelledOn(letter: Letter, pc: PitchClass): SpelledNote {
  const offset = pitchClass(pc - naturalPitch(letter))
  const accidental = offset > 5 ? offset - 12 : offset
  return Math.abs(accidental) <= 2 && isAccidental(accidental)
    ? { letter, accidental }
    : plainSpelling(pc, accidental > 0)
}

export const spellAbove = (from: SpelledNote, interval: Interval): SpelledNote =>
  spelledOn(
    letterAt(letterIndex(from.letter) + interval.steps),
    pitchClass(pitchClassOf(from) + interval.semitones),
  )

export const spellsAbove = (from: SpelledNote, interval: Interval): boolean =>
  spellAbove(from, interval).letter === letterAt(letterIndex(from.letter) + interval.steps)

export const spellBelow = (from: SpelledNote, interval: Interval): SpelledNote =>
  spelledOn(
    letterAt(letterIndex(from.letter) - interval.steps),
    pitchClass(pitchClassOf(from) - interval.semitones),
  )

export function intervalBetween(from: SpelledNote, to: SpelledNote): Interval {
  return {
    steps: (((letterIndex(to.letter) - letterIndex(from.letter)) % 7) + 7) % 7,
    semitones: pitchClass(pitchClassOf(to) - pitchClassOf(from)),
  }
}

export type Quality = 'major' | 'minor' | 'perfect' | 'diminished' | 'augmented'

export const PERFECT_STEPS: ReadonlySet<number> = new Set([0, 3, 4])
const FROM_PERFECT: Readonly<Partial<Record<Quality, number>>> = {
  perfect: 0,
  diminished: -1,
  augmented: 1,
}
const FROM_MAJOR: Readonly<Partial<Record<Quality, number>>> = {
  major: 0,
  minor: -1,
  diminished: -2,
  augmented: 1,
}

export function qualifiedInterval(degree: number, quality: Quality): Interval | null {
  const steps = degree - 1
  const simple = steps % 7
  const by = (PERFECT_STEPS.has(simple) ? FROM_PERFECT : FROM_MAJOR)[quality]
  if (by === undefined) return null
  const semitones = plainSemitones(simple) + Math.floor(steps / 7) * 12 + by
  return semitones < 0 ? null : { steps, semitones }
}

export function movedByInterval(from: SpelledNote, { steps, semitones }: Interval): SpelledNote {
  const interval = { steps: Math.abs(steps), semitones: Math.abs(semitones) }
  return steps < 0 || semitones < 0 ? spellBelow(from, interval) : spellAbove(from, interval)
}
