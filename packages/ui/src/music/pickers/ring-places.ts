import {
  keySignature,
  PITCH_CLASSES,
  pitchClassOf,
  plainSpelling,
  rootSpelling,
  sameNote,
  signatureKey,
  tonicSpelling,
  type PitchClass,
  type SpelledNote,
} from '@piano/music'
import { KEY_PLACES, KEY_SECTORS } from '../key-sectors'

export type NoteSpellings = 'both' | 'usual'

export const evenly = (at: number, count: number) => ({
  from: (at - 0.5) / count,
  to: (at + 0.5) / count,
})

interface NotePlace {
  readonly spelled: SpelledNote
  readonly from: number
  readonly to: number
}

const spelledTwice = (pc: PitchClass) =>
  !sameNote(plainSpelling(pc, true), plainSpelling(pc, false))

const ONE_NAME = 0.074
const TWICE = PITCH_CLASSES.filter(spelledTwice).length
const TWO_NAMES = (1 - ONE_NAME * (PITCH_CLASSES.length - TWICE)) / TWICE

const roundWithBothNames = (): readonly NotePlace[] => {
  let from = -ONE_NAME / 2
  return PITCH_CLASSES.flatMap((pc): NotePlace[] => {
    const start = from
    const sharp = plainSpelling(pc, true)
    if (!spelledTwice(pc)) {
      from += ONE_NAME
      return [{ spelled: sharp, from: start, to: from }]
    }
    const middle = start + TWO_NAMES / 2
    from += TWO_NAMES
    return [
      { spelled: sharp, from: start, to: middle },
      { spelled: plainSpelling(pc, false), from: middle, to: from },
    ]
  })
}

export const NOTES_ROUND: Readonly<Record<NoteSpellings, readonly NotePlace[]>> = {
  both: roundWithBothNames(),
  usual: PITCH_CLASSES.map((pc) => ({
    spelled: rootSpelling(pc, false),
    ...evenly(pc, PITCH_CLASSES.length),
  })),
}

export const sameChoice = (spellings: NoteSpellings, a: SpelledNote, b: SpelledNote) =>
  spellings === 'both' ? sameNote(a, b) : pitchClassOf(a) === pitchClassOf(b)

const EVERY_SIGNATURE = KEY_SECTORS.map(({ count, at, reach }) => ({
  count,
  from: (at - reach) / KEY_PLACES,
  to: (at + reach) / KEY_PLACES,
}))

export const signaturesRound = (spellings: NoteSpellings, minor: boolean) =>
  spellings === 'both'
    ? EVERY_SIGNATURE
    : Array.from({ length: KEY_PLACES }, (_, at) => {
        const { tonic } = signatureKey(at > KEY_PLACES / 2 ? at - KEY_PLACES : at, minor)
        return {
          count: keySignature({ tonic: tonicSpelling(pitchClassOf(tonic), minor), minor }),
          ...evenly(at, KEY_PLACES),
        }
      })

export const KEY_COUNTS = EVERY_SIGNATURE.map(({ count }) => count)
