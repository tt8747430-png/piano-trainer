import type { Chord } from './chord'
import { tableIntervalNames, type ChordQuality } from './chord-quality'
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

const FIFTH = 4

const KEYS: readonly Key[] = [
  ...CIRCLE_OF_FIFTHS.map((place) => place.major),
  ...CIRCLE_OF_FIFTHS.map((place) => place.minor),
]

export function keysHolding(root: SpelledNote, quality: ChordQuality): KeyHolding[] {
  const holding = KEYS.flatMap((key) => {
    const chord: Chord = { root: spellInKey(pitchClassOf(root), key), quality }
    const numeral = chordInKey(chord, key) ? numeralOf(chord, key) : null
    return numeral ? [{ key, chord, numeral }] : []
  })
  const tones = tableIntervalNames(quality)
  if (!tones.includes('M3') || !tones.includes('m7')) return holding
  const resolves = ({ numeral }: KeyHolding) => numeral.degree === FIFTH && numeral.shift === 0
  return [...holding.filter(resolves), ...holding.filter((each) => !resolves(each))]
}
