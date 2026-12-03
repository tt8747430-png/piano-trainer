import { isLeftFigureId, isPatternRef, isRightFigureId } from '@/entities/pattern'
import type { VersionParams } from '@/entities/piece'
import { SONG_VERSIONS } from '@/features/practice'
import { isOneOf } from '@/shared/lib'
import { CHORD_SIZES, isInversion } from '@/shared/lib/music'
import type { PlayerSearch } from './player-search'

/** What a version of a song is (R74, VERPANEL): its level and the accompaniment it plays. */
const VERSION_KEYS = [
  'version',
  'pattern',
  'rh',
  'lh',
  'inversion',
  'nearest',
  'chordSize',
] as const
type VersionSearch = Pick<PlayerSearch, (typeof VERSION_KEYS)[number]>

/** The song as written: every choice a version makes left to the song's own. */
export const AS_WRITTEN: VersionSearch = {
  version: 'original',
  pattern: undefined,
  rh: undefined,
  lh: undefined,
  inversion: undefined,
  nearest: undefined,
  chordSize: undefined,
}

/** The choices a version keeps, as the Player plays them now: only those that differ from the song's own. */
export function versionParams(search: PlayerSearch): VersionParams {
  const kept: Record<string, string | number | boolean> = {}
  for (const key of VERSION_KEYS) {
    const value = search[key]
    if (value !== undefined && value !== AS_WRITTEN[key]) kept[key] = value
  }
  return kept
}

const isVersion = isOneOf(SONG_VERSIONS)
const isChordSize = isOneOf(CHORD_SIZES)

/** A saved version's choices read back for the Player's URL: what does not read is the song's own. */
export function versionSearch(params: VersionParams): VersionSearch {
  const { version, pattern, rh, lh, inversion, nearest, chordSize } = params
  return {
    version: isVersion(version) ? version : 'original',
    pattern: pattern === 'chart' || isPatternRef(pattern) ? pattern : undefined,
    rh: isRightFigureId(rh) ? rh : undefined,
    lh: isLeftFigureId(lh) ? lh : undefined,
    inversion: isInversion(inversion) ? inversion : undefined,
    nearest: typeof nearest === 'boolean' ? nearest : undefined,
    chordSize: isChordSize(chordSize) ? chordSize : undefined,
  }
}
