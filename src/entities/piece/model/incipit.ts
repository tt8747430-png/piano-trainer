import { catalogPatterns } from '@/entities/pattern/@x/piece'
import { notate, openingOf, type Score } from '@piano/music/notation'
import type { Piece } from './types'
import { arrangePiece, ownChoice } from './arrange-piece'

const INCIPIT_BARS = 2
const ENTRY_BARS = 8

function openingScore(piece: Piece, bars: number): Score {
  const score = notate(
    openingOf(
      arrangePiece(piece, { ...ownChoice(piece), tune: true }, catalogPatterns, {
        firstBars: bars + 2,
      }),
      bars + 1,
    ),
    { pitch: 'concert' },
  )
  const staff = score.staves[0]
  return {
    ...score,
    plain: true,
    staves: staff ? [staff] : score.staves,
    measures: score.measures.slice(0, bars).map(({ tempo: _, ...measure }) => measure),
  }
}

const isSilent = ({ measures, staves }: Score) =>
  !measures.some((measure) =>
    staves.some((staff) =>
      measure.staves[staff]?.some(({ events }) => events.some(({ kind }) => kind === 'notes')),
    ),
  )

const kept = new WeakMap<Piece, Score>()

export function incipitOf(piece: Piece): Score {
  const known = kept.get(piece)
  if (known) return known
  const first = openingScore(piece, INCIPIT_BARS)
  const incipit = isSilent(first) ? openingScore(piece, ENTRY_BARS) : first
  kept.set(piece, incipit)
  return incipit
}
