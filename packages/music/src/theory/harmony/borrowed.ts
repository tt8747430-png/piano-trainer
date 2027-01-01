import type { Key } from '../key'
import { sameSounding } from '../chord'
import { numeralOf } from '../numerals'
import { scaleChords, SIZE_NOTES, type ChordSize } from '../scale-chord'
import { diatonicChords, type DiatonicChord } from './diatonic'

export function borrowedChords(key: Key, size: ChordSize): DiatonicChord[] {
  const home = diatonicChords(key, size)
  const parallel = scaleChords(key.tonic, key.minor ? 'major' : 'natural', SIZE_NOTES[size])
  return parallel.flatMap(({ degree, root, quality }) => {
    if (!quality || home.some((chord) => sameSounding(chord, { root, quality }))) return []
    const numeral = numeralOf({ root, quality }, key)
    return numeral ? [{ degree, root, quality, numeral }] : []
  })
}
