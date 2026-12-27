import type { Key } from '../key'
import { pitchClassOf } from '../note'
import { numeralOf } from '../numerals'
import { scaleChords, SIZE_NOTES, type ChordSize } from '../scale-chord'
import { diatonicChords, type DiatonicChord } from './diatonic'

const sameChord = (chord: Pick<DiatonicChord, 'root' | 'quality'>): string =>
  `${pitchClassOf(chord.root)}:${chord.quality}`

export function borrowedChords(key: Key, size: ChordSize): DiatonicChord[] {
  const home = new Set(diatonicChords(key, size).map(sameChord))
  const parallel = scaleChords(key.tonic, key.minor ? 'major' : 'natural', SIZE_NOTES[size])
  return parallel.flatMap(({ degree, root, quality }) => {
    if (!quality || home.has(sameChord({ root, quality }))) return []
    const numeral = numeralOf({ root, quality }, key)
    return numeral ? [{ degree, root, quality, numeral }] : []
  })
}
