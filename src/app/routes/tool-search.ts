import type { ChordFinderView } from '@/pages/chord-finder'
import type { CircleView } from '@/pages/circle-of-fifths'
import { keyListParam, readKeyList } from '@/shared/lib'
import { keyParam } from '@/shared/lib/music'
import { C_MAJOR_PARAM, readKey, routeSearch, type Raw } from './read-search'

export const CHORD_FINDER_DEFAULTS: ChordFinderView = { keys: '', key: C_MAJOR_PARAM }
export function readChordFinderSearch(raw: Raw): ChordFinderView {
  const key = readKey(raw.key)
  return {
    keys: keyListParam(readKeyList(raw.keys)),
    key: key ? keyParam(key) : CHORD_FINDER_DEFAULTS.key,
  }
}
export const chordFinderSearch = routeSearch(readChordFinderSearch, CHORD_FINDER_DEFAULTS)
export const CHORD_FINDER_KEPT = ['key'] as const satisfies readonly (keyof ChordFinderView)[]

function readCircleSearch(raw: Raw): CircleView {
  const key = readKey(raw.key)
  return key ? { key: keyParam(key) } : {}
}
export const circleSearch = routeSearch(readCircleSearch, {})
