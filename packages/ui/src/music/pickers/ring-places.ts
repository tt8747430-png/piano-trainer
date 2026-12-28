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

export const NOTES_ROUND: Readonly<Record<NoteSpellings, readonly SpelledNote[]>> = {
  both: PITCH_CLASSES.flatMap((pc) => {
    const sharp = plainSpelling(pc, true)
    const flat = plainSpelling(pc, false)
    return sameNote(sharp, flat) ? [sharp] : [sharp, flat]
  }),
  usual: PITCH_CLASSES.map((pc) => rootSpelling(pc, false)),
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
