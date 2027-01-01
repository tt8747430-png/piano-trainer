import {
  sightReading,
  type SightReadingBars,
  type SightReadingBeats,
  type SightReadingChoice,
  type SightReadingLevel,
} from '@/shared/lib/exercise'
import type { PracticeView } from '@/widgets/player'
import { keyFromParam, type KeyParam } from '@piano/music'
import type { Performance } from '@piano/music/arrangement'

export interface SightReadingSearch extends PracticeView {
  readonly level: SightReadingLevel
  readonly key: KeyParam
  readonly beats: SightReadingBeats
  readonly bars: SightReadingBars
  readonly piece?: number
  readonly cover?: boolean
  readonly hints?: boolean
}

const PIECES = 9999

export function anotherPiece(now?: number): number {
  const piece = 1 + Math.floor(Math.random() * PIECES)
  return piece === now ? (piece % PIECES) + 1 : piece
}

export const SIGHT_READING_PIECES = PIECES

export function sightReadingMusic({
  level,
  key,
  beats,
  bars,
  hands,
  piece = 1,
}: Pick<SightReadingSearch, 'level' | 'key' | 'beats' | 'bars' | 'hands' | 'piece'>): Performance {
  const choice: SightReadingChoice = { level, key: keyFromParam(key), beats, bars, hands, piece }
  return sightReading(choice)
}
