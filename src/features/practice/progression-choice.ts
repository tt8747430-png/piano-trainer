import type { Accompaniment, PatternFit, PatternId } from '@/entities/pattern'
import type { ChordSize, Key, KeyWalk, Numeral } from '@/shared/lib/music'

export const PROGRESSION = {
  numerals: 'I-V-vi-IV',
  minorNumerals: 'i-VI-III-VII',
  tempo: 80,
  pattern: 'block',
  chordSize: 'triads',
  fit: { methodCodes: false, tune: false, key: true, simpleTime: true },
} as const satisfies {
  readonly numerals: string
  readonly minorNumerals: string
  readonly tempo: number
  readonly pattern: PatternId
  readonly chordSize: ChordSize
  readonly fit: PatternFit
}

export interface ProgressionChoice extends Accompaniment {
  readonly numerals: readonly Numeral[]
  readonly key: Key
  readonly chordSize: ChordSize
  readonly walk: KeyWalk | null
}
