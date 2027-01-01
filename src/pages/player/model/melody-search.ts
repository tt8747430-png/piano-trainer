import { sightReading, type EarBars, type EarLevel } from '@/shared/lib/exercise'
import type { PracticeView } from '@/widgets/player'
import { keyFromParam, type KeyParam } from '@piano/music'
import type { Performance } from '@piano/music/arrangement'
import { SIGHT_READING_PIECES } from './sight-reading-search'

export interface MelodySearch extends PracticeView {
  readonly level: EarLevel
  readonly key: KeyParam
  readonly bars: EarBars
  readonly piece?: number
}

const TRIES = 40
const DIFFERENT_NOTES = 3

const moves = ({ notes }: Performance) =>
  new Set(notes.map(({ midi }) => midi)).size >= DIFFERENT_NOTES &&
  notes.every(({ midi }, i) => midi !== notes[i - 1]?.midi || midi !== notes[i - 2]?.midi)

export function melodyMusic({
  level,
  key,
  bars,
  piece = 1,
}: Pick<MelodySearch, 'level' | 'key' | 'bars' | 'piece'>): Performance {
  const tune = (attempt: number) =>
    sightReading({
      level,
      key: keyFromParam(key),
      beats: 4,
      bars,
      hands: 'rh',
      piece: piece + attempt * SIGHT_READING_PIECES,
    })
  for (let attempt = 0; attempt < TRIES; attempt++) {
    const made = tune(attempt)
    if (moves(made)) return made
  }
  return tune(0)
}
