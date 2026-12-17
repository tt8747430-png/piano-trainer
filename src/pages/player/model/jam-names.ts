import type { JamChord } from '@/features/jam'
import {
  keyScale,
  numeralOf,
  numeralText,
  printedNote,
  printedSymbol,
  qualitySuffix,
  scaleChordAt,
  type Key,
} from '@/shared/lib/music'

export const jamSymbol = (chord: JamChord): string =>
  printedNote(chord.root) + printedSymbol(qualitySuffix(chord.quality))

export function jamNumeral(chord: JamChord, key: Key): string {
  const numeral = numeralOf(chord, key)
  return numeral ? numeralText(numeral) : ''
}

export function degreeNumeral(degree: number, key: Key): string {
  return jamNumeral({ degree, ...scaleChordAt(key.tonic, keyScale(key), degree, 3) }, key)
}
