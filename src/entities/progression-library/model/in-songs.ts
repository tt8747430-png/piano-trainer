import { factsOf, type Piece } from '@/entities/piece/@x/progression-library'
import { findNumerals, parseNumerals, type Key, type Numeral } from '@piano/music'
import { sameValue } from '@/shared/lib'
import { catalogProgressionItems, progressionMode } from './selectors'
import type { Progression } from './types'

interface Bars {
  readonly first: number
  readonly last: number
}

export interface SongPlace {
  readonly bars: Bars
  readonly pickup: boolean
}

interface Found extends SongPlace {
  readonly key: Key
  readonly stretch: number
  readonly span: Bars
}

const placeOf = ({ bars, pickup }: Found): SongPlace => ({ bars, pickup })

function found(piece: Piece, numerals: readonly Numeral[], minor: boolean): Found[] {
  const { stretches, pickup } = factsOf(piece)
  return stretches.flatMap((stretch, at) =>
    stretch.key.minor !== minor
      ? []
      : findNumerals(stretch.readings, numerals, stretch.key).map((span) => {
          const bars = { first: stretch.bars[span.first] ?? 0, last: stretch.bars[span.last] ?? 0 }
          return {
            stretch: at,
            span,
            bars,
            key: stretch.key,
            pickup,
          }
        }),
  )
}

const progressionPlaces = (
  piece: Piece,
  numerals: readonly Numeral[],
  minor: boolean,
): SongPlace[] => found(piece, numerals, minor).map(placeOf)

interface SongWith {
  readonly piece: Piece
  readonly places: readonly SongPlace[]
}

export const songsWith = (
  pieces: readonly Piece[],
  numerals: readonly Numeral[],
  minor: boolean,
): SongWith[] =>
  pieces.flatMap((piece) => {
    const places = progressionPlaces(piece, numerals, minor)
    return places.length > 0 ? [{ piece, places }] : []
  })

interface UsedProgression {
  readonly progression: Progression
  readonly key: Key
  readonly places: readonly SongPlace[]
}

export function heardLine(numerals: readonly Numeral[], modal: boolean): readonly Numeral[] {
  const [first] = numerals
  return modal && first && !sameValue(numerals.at(-1), first) ? [...numerals, first] : numerals
}

const linesOf = () =>
  catalogProgressionItems().map((progression) => ({
    progression,
    lines: [false, true].flatMap((minor) => {
      if (progressionMode(progression, minor) !== minor) return []
      const numerals = parseNumerals(progression[minor ? 'minor' : 'major'] ?? '')
      return numerals
        ? [{ minor, numerals: heardLine(numerals, progression.mode !== undefined) }]
        : []
    }),
  }))

const inside = (inner: Found, outer: Found): boolean =>
  inner.stretch === outer.stretch &&
  outer.span.first <= inner.span.first &&
  inner.span.last <= outer.span.last &&
  outer.span.last - outer.span.first > inner.span.last - inner.span.first

export function progressionsOf(piece: Piece): UsedProgression[] {
  const all = linesOf().map(({ progression, lines }) => ({
    progression,
    places: lines.flatMap(({ minor, numerals }) => found(piece, numerals, minor)),
  }))
  const everywhere = all.flatMap(({ places }) => places)
  return all
    .flatMap(({ progression, places }) => {
      const outermost = places.filter((place) => !everywhere.some((other) => inside(place, other)))
      const [first] = outermost
      return first ? [{ progression, key: first.key, places: outermost, first }] : []
    })
    .sort(
      (a, b) =>
        a.first.stretch - b.first.stretch ||
        a.first.span.first - b.first.span.first ||
        a.first.span.last - b.first.span.last,
    )
    .map(({ progression, key, places }) => ({
      progression,
      key,
      places: places.map(placeOf),
    }))
}
