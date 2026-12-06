import { isLeftFigureId, isPatternRef, isRightFigureId } from '@/entities/pattern'
import { isHarmonyId, type VersionParams } from '@/entities/piece'
import { SONG_VERSIONS } from '@/features/practice'
import { isOneOf } from '@/shared/lib'
import { CHORD_SIZES, isInversion } from '@/shared/lib/music'
import type { PlayerSearch } from './player-search'

const VERSION_KEYS = [
  'version',
  'harmony',
  'pattern',
  'rh',
  'lh',
  'inversion',
  'nearest',
  'chordSize',
] as const
type VersionSearch = Pick<PlayerSearch, (typeof VERSION_KEYS)[number]>

export const AS_WRITTEN: VersionSearch = {
  version: 'original',
  harmony: undefined,
  pattern: undefined,
  rh: undefined,
  lh: undefined,
  inversion: undefined,
  nearest: undefined,
  chordSize: undefined,
}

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

export function versionSearch(params: VersionParams): VersionSearch {
  const { version, harmony, pattern, rh, lh, inversion, nearest, chordSize } = params
  return {
    version: isVersion(version) ? version : 'original',
    harmony: isHarmonyId(harmony) ? harmony : undefined,
    pattern: pattern === 'chart' || isPatternRef(pattern) ? pattern : undefined,
    rh: isRightFigureId(rh) ? rh : undefined,
    lh: isLeftFigureId(lh) ? lh : undefined,
    inversion: isInversion(inversion) ? inversion : undefined,
    nearest: typeof nearest === 'boolean' ? nearest : undefined,
    chordSize: isChordSize(chordSize) ? chordSize : undefined,
  }
}
