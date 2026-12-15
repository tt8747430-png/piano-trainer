import {
  chordRole,
  nashvilleNumber,
  rootMove,
  numeralChord,
  parseChordSymbol,
  numeralText,
  type Chord,
  type ChordSize,
  type ChurchMode,
  type Key,
  type Numeral,
  type RoleOf,
  type RootMove,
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

export const rowMoves = (chords: readonly RowChord[]): (RootMove | null)[] =>
  chords.map(({ chord }, place) => {
    const before = chords[place - 1]
    return before ? rootMove(before.chord.root, chord.root) : null
  })
