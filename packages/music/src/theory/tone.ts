import { spellAbove, type LabelledInterval } from './interval'
import { letterIndex, pitchClassOf, type SpelledNote } from './note'
import type { PitchClass } from './pitch'

export const CHORD_ROLES = ['root', '3rd', '5th', '7th', '9th', '11th', '13th'] as const
export type ChordRole = (typeof CHORD_ROLES)[number]

export const TENSIONS: ReadonlySet<ChordRole> = new Set(['9th', '11th', '13th'])

export const TWO_HANDS_FROM_TONES = 5

export interface Tone {
  readonly note: SpelledNote
  readonly pitchClass: PitchClass
  readonly semitones: number
  readonly role: ChordRole
  readonly degree: string
}

const ROLE_BY_STEPS: readonly ChordRole[] = ['root', '9th', '3rd', '11th', '5th', '13th', '7th']

export const roleAbove = (root: SpelledNote, above: SpelledNote): ChordRole =>
  ROLE_BY_STEPS[(letterIndex(above.letter) - letterIndex(root.letter) + 7) % 7] ?? 'root'

export function toneAbove(root: SpelledNote, interval: LabelledInterval): Tone {
  const spelled = spellAbove(root, interval)
  const role = ROLE_BY_STEPS[interval.steps % 7]
  if (!role) throw new RangeError(`${interval.steps} is not a count of letter steps`)
  return {
    note: spelled,
    pitchClass: pitchClassOf(spelled),
    semitones: interval.semitones,
    role,
    degree: interval.degree,
  }
}
