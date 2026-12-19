import type { ChurchMode, Key } from './key'
import { numeralOf, numeralGrows, type Numeral } from './numerals'
import { scaleChordAt } from './scale-chord'

export function readInMode(numerals: readonly Numeral[], key: Key, mode: ChurchMode): Numeral[] {
  return numerals.map((numeral) => {
    if (numeral.shift !== 0 || numeral.of || !numeralGrows(numeral)) return numeral
    const own = numeralOf(scaleChordAt(key.tonic, mode, numeral.degree, 3), key)
    if (!own) return numeral
    return numeral.bass ? { ...own, bass: numeral.bass } : own
  })
}
