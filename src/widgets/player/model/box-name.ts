import type { ProgressionNames } from '@/entities/settings'
import {
  chordSymbol,
  printedNashville,
  numeralOf,
  numeralText,
  printedSymbol,
  type Chord,
  type Key,
} from '@piano/music'

export function boxName(chord: Chord, key: Key, names: ProgressionNames): string {
  if (names === 'chords') return printedSymbol(chordSymbol(chord))
  if (names === 'nashville') return printedNashville(chord, key)
  const numeral = numeralOf(chord, key)
  return numeral ? numeralText(numeral) : printedSymbol(chordSymbol(chord))
}
