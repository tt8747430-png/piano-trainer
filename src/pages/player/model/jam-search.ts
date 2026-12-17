import {
  isJamFamily,
  JAM_FAMILIES,
  type JamFamily,
  type JamLength,
  type JamSetup,
} from '@/features/jam'
import { keyFromParam, type KeyParam } from '@/shared/lib/music'

export interface JamSearch {
  readonly key: KeyParam
  readonly way?: 'own'
  readonly chords: string
  readonly length: JamLength
  readonly tempo: number
}

export const JAM_CHORDS: readonly JamFamily[] = ['triads', 'sevenths']

export const familiesParam = (families: readonly JamFamily[]): string =>
  JAM_FAMILIES.filter((family) => families.includes(family)).join('.')

export function familiesOf(param: string): JamFamily[] {
  const written = param.split('.').filter(isJamFamily)
  return written.length > 0
    ? JAM_FAMILIES.filter((family) => written.includes(family))
    : [...JAM_CHORDS]
}

export const jamSetupOf = (search: JamSearch): JamSetup => ({
  key: keyFromParam(search.key),
  families: familiesOf(search.chords),
  own: search.way === 'own',
  length: search.length,
  tempo: search.tempo,
})
