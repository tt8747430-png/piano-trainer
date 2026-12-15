import type { Chord } from './chord'
import type { ChordQuality } from './chord-quality'
import { CIRCLE_OF_FIFTHS } from './circle'
import type { Key } from './key'
import { pitchClassOf, type SpelledNote } from './note'
import { numeralOf, type Numeral } from './numerals'
import { chordInKey } from './passing-chords'
import { spellInKey } from './scale'

export interface KeyHolding {
  readonly key: Key
  readonly chord: Chord
  readonly numeral: Numeral
}

const KEYS: readonly Key[] = [
  ...CIRCLE_OF_FIFTHS.map((place) => place.major),
  ...CIRCLE_OF_FIFTHS.map((place) => place.minor),
]

export function keysHolding(root: SpelledNote, quality: ChordQuality): KeyHolding[] {
  return KEYS.flatMap((key) => {
    const chord: Chord = { root: spellInKey(pitchClassOf(root), key), quality }
    const numeral = chordInKey(chord, key) ? numeralOf(chord, key) : null
    return numeral ? [{ key, chord, numeral }] : []
  })
}
