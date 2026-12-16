import {
  chordRole,
  nashvilleNumber,
  numeralChord,
  parseChordSymbol,
  numeralText,
  type Chord,
  type ChordSize,
  type ChurchMode,
  type Key,
  type Numeral,
  type RoleOf,
} from '@/shared/lib/music'

export interface RowChord {
  readonly chord: Chord
  readonly caption?: string
  readonly symbol?: string
  readonly detail?: string
  readonly role?: RoleOf
}

export const symbolsRow = (symbols: readonly string[]): RowChord[] =>
  symbols.map((symbol) => ({ chord: parseChordSymbol(symbol), symbol }))

type RowNames = 'numerals' | 'nashville' | 'chords'

export const progressionRow = (
  numerals: readonly Numeral[],
  key: Key,
  size: ChordSize,
  { mode, names = 'numerals' }: { mode?: ChurchMode | undefined; names?: RowNames } = {},
): RowChord[] =>
  numerals.map((numeral) => {
    const chord = numeralChord(numeral, key, size, mode)
    const caption =
      names === 'numerals'
        ? numeralText(numeral)
        : names === 'nashville'
          ? nashvilleNumber(chord, key)
          : undefined
    return {
      chord,
      ...(caption === undefined ? {} : { caption }),
      role: chordRole(numeral, key.minor),
    }
  })
