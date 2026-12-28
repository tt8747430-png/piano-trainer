import { C_MAJOR } from '@piano/music'
import { notate, type Score } from '@piano/music/notation'
import { loadOpenings } from './score/load'
import type { OpeningShown } from './score/opening-picture'

export const EMPTY_STAFF = notate({
  key: C_MAJOR,
  meter: '4/4',
  bars: [{ startTick: 0, beats: 4 }],
  notes: [],
  chords: [],
  staves: [{ clef: 'treble' }],
  piano: false,
})

const pictures = new WeakMap<Score, Map<string, string>>()

const keyOf = (shown: OpeningShown, aspect: number) => `${shown} ${aspect}`

export const keptOpening = (
  score: Score,
  shown: OpeningShown,
  aspect: number,
): string | undefined => pictures.get(score)?.get(keyOf(shown, aspect))

export async function prepareOpening(
  score: Score,
  shown: OpeningShown = 'notes',
  aspect = 1,
): Promise<string> {
  const kept = keptOpening(score, shown, aspect)
  if (kept !== undefined) return kept
  const { openingPicture } = await loadOpenings()
  const made = await openingPicture(score, shown, aspect)
  const own = pictures.get(score) ?? new Map<string, string>()
  pictures.set(score, own.set(keyOf(shown, aspect), made))
  return made
}
