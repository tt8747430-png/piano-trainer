import {
  C_MAJOR,
  chordSymbol,
  readChordSymbol,
  transposeChord,
  transposedKey,
  type Chord,
  type Tick,
} from '@piano/music'
import { isSingleStaff, type ChordMark, type Measure, type Score, type StaffId } from './types'

export const instrumentTransposition = (
  score: Score,
  measure: Pick<Measure, 'transpositions'>,
  staff: StaffId,
): number =>
  isSingleStaff(staff)
    ? (measure.transpositions?.[staff] ?? score.transposed?.[staff] ?? score.concert?.[staff] ?? 0)
    : 0

export const writtenTransposition = (
  score: Score,
  measure: Pick<Measure, 'transpositions'>,
  staff: StaffId,
): number => (score.concert ? 0 : instrumentTransposition(score, measure, staff))

export function writtenChord(
  score: Score,
  measure: Pick<Measure, 'key' | 'transpositions'>,
  staff: StaffId,
  chord: Chord,
): Chord {
  const shift = writtenTransposition(score, measure, staff)
  if (shift === 0) return chord
  const key = measure.key ?? score.key
  const from = key.open ? C_MAJOR : key
  return transposeChord(chord, from.tonic, transposedKey(from, shift).tonic)
}

type NamedChord = Pick<ChordMark, 'symbol' | 'capo'>

export function writtenChordMark<Mark extends NamedChord>(
  score: Score,
  measure: Pick<Measure, 'key' | 'transpositions'>,
  mark: Mark,
  top: StaffId | undefined = score.staves[0],
): Mark {
  if (top === undefined || writtenTransposition(score, measure, top) === 0) return mark
  const written = (symbol: string) => {
    const chord = readChordSymbol(symbol)
    return chord ? chordSymbol(writtenChord(score, measure, top, chord)) : symbol
  }
  return {
    ...mark,
    symbol: written(mark.symbol),
    ...(mark.capo ? { capo: { ...mark.capo, symbol: written(mark.capo.symbol) } } : {}),
  }
}

export const writtenChords = <Mark extends NamedChord & { readonly startTick: Tick }>(
  score: Score,
  chords: readonly Mark[],
  top: StaffId | undefined,
): readonly Mark[] =>
  chords.map((chord) => {
    const measure = score.measures.find(
      ({ startTick, ticks }) => startTick <= chord.startTick && chord.startTick < startTick + ticks,
    )
    return measure ? writtenChordMark(score, measure, chord, top) : chord
  })
