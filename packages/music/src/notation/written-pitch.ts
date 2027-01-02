import {
  C_MAJOR,
  chordSymbol,
  readChordSymbol,
  transposeChord,
  transposedKey,
  type Chord,
  type Tick,
} from '@piano/music'
import {
  isSingleStaff,
  switchesOn,
  type ChordMark,
  type Measure,
  type Score,
  type StaffId,
} from './types'

export const instrumentTransposition = (
  score: Score,
  measure: Pick<Measure, 'transpositions' | 'switches'>,
  staff: StaffId,
  tick = -Infinity,
): number =>
  isSingleStaff(staff)
    ? (switchesOn(measure, staff).findLast((each) => each.tick <= tick)?.transposition ??
      measure.transpositions?.[staff] ??
      score.transposed?.[staff] ??
      score.concert?.[staff] ??
      0)
    : 0

export const writtenTransposition = (
  score: Score,
  measure: Pick<Measure, 'transpositions' | 'switches'>,
  staff: StaffId,
  tick = -Infinity,
): number => (score.concert ? 0 : instrumentTransposition(score, measure, staff, tick))

export function writtenChord(
  score: Score,
  measure: Pick<Measure, 'key' | 'transpositions' | 'switches'>,
  staff: StaffId,
  chord: Chord,
  tick = -Infinity,
): Chord {
  const shift = writtenTransposition(score, measure, staff, tick)
  if (shift === 0) return chord
  const key = measure.key ?? score.key
  const from = key.open ? C_MAJOR : key
  return transposeChord(chord, from.tonic, transposedKey(from, shift).tonic)
}

type NamedChord = Pick<ChordMark, 'symbol' | 'capo'>

export function writtenChordMark<Mark extends NamedChord>(
  score: Score,
  measure: Pick<Measure, 'key' | 'transpositions' | 'switches'>,
  mark: Mark,
  top: StaffId | undefined,
  tick: Tick,
): Mark {
  if (top === undefined || writtenTransposition(score, measure, top, tick) === 0) return mark
  const written = (symbol: string) => {
    const chord = readChordSymbol(symbol)
    return chord ? chordSymbol(writtenChord(score, measure, top, chord, tick)) : symbol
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
    return measure ? writtenChordMark(score, measure, chord, top, chord.startTick) : chord
  })
