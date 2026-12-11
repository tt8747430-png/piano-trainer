import type { Accompaniment, PatternFit, PatternId } from '@/entities/pattern'
import { isOneOf } from '@/shared/lib'
import { CHORD_QUALITIES, type ChordQuality, type SpelledNote } from '@/shared/lib/music'

export const CHROMATIC_DIRECTIONS = ['up', 'down', 'both', 'fifths'] as const
export type ChromaticDirection = (typeof CHROMATIC_DIRECTIONS)[number]

export type ChromaticChords = readonly [ChordQuality, ...ChordQuality[]]

export const CHROMATIC = {
  chords: ['maj'],
  direction: 'up',
  tempo: 72,
  pattern: 'block',
  fit: { methodCodes: false, tune: false, key: false, simpleTime: true },
} as const satisfies {
  readonly chords: ChromaticChords
  readonly direction: ChromaticDirection
  readonly tempo: number
  readonly pattern: PatternId
  readonly fit: PatternFit
}

export interface ChromaticChoice extends Accompaniment {
  readonly root: SpelledNote
  readonly chords: ChromaticChords
  readonly direction: ChromaticDirection
}

const isQuality = isOneOf(CHORD_QUALITIES)

export const inTableOrder = (chords: readonly ChordQuality[]): ChordQuality[] =>
  CHORD_QUALITIES.filter((quality) => chords.includes(quality))

export function readChords(value: unknown): ChromaticChords {
  const [first, ...rest] =
    typeof value === 'string' ? inTableOrder(value.split('.').filter(isQuality)) : []
  return first ? [first, ...rest] : CHROMATIC.chords
}

export const chordsParam = (chords: readonly ChordQuality[]): string =>
  inTableOrder(chords).join('.')
