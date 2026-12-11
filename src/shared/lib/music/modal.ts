import type { Key } from './key'
import type { SpelledNote } from './note'
import { numeralOf, numeralGrows, type Numeral } from './numerals'
import { scaleChordAt } from './scale-chord'

export const CHURCH_MODES = ['lydian', 'mixolydian', 'dorian', 'phrygian', 'locrian'] as const
export type ChurchMode = (typeof CHURCH_MODES)[number]

const MINOR_MODES: ReadonlySet<ChurchMode> = new Set(['dorian', 'phrygian', 'locrian'])

export const isMinorMode = (mode: ChurchMode): boolean => MINOR_MODES.has(mode)

export const modeKey = (tonic: SpelledNote, mode: ChurchMode): Key => ({
  tonic,
  minor: isMinorMode(mode),
})

export function readInMode(numerals: readonly Numeral[], key: Key, mode: ChurchMode): Numeral[] {
  return numerals.map((numeral) => {
    if (numeral.shift !== 0 || numeral.of || !numeralGrows(numeral)) return numeral
    const own = numeralOf(scaleChordAt(key.tonic, mode, numeral.degree, 3), key)
    if (!own) return numeral
    return numeral.bass ? { ...own, bass: numeral.bass } : own
  })
}
