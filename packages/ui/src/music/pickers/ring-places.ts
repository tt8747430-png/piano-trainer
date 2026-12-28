import {
  keySignature,
  PITCH_CLASSES,
  pitchClassOf,
  plainSpelling,
  rootSpelling,
  sameNote,
  signatureKey,
  tonicSpelling,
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

export const NOTES_ROUND: Readonly<Record<NoteSpellings, readonly NotePlace[]>> = {
  both: PITCH_CLASSES.flatMap((pc): NotePlace[] => {
    const sharp = plainSpelling(pc, true)
    const flat = plainSpelling(pc, false)
    const { from, to } = evenly(pc, PITCH_CLASSES.length)
    if (sameNote(sharp, flat)) return [{ spelled: sharp, from, to }]
    const middle = (from + to) / 2
    return [
      { spelled: sharp, from, to: middle },
      { spelled: flat, from: middle, to },
    ]
  }),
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
