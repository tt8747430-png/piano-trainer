import { catalogPatterns } from '@/entities/pattern/@x/piece'
import { LETTERS } from '@piano/music'
import { clefIn, notate, openingOf, type Score } from '@piano/music/notation'
import { isPiece, type Entry, type Piece } from './types'
import { arrangePiece, ownChoice } from './arrange-piece'

const INCIPIT_BARS = 2
const ENTRY_BARS = 8

export function incipitScore(piece: Piece, bars: number = INCIPIT_BARS): Score {
  return { ...openingScore(piece, bars), plain: true }
}

export function openingScore(piece: Piece, bars: number): Score {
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
    staves: staff ? [staff] : score.staves,
    measures: score.measures.slice(0, bars).map(({ tempo: _, ...measure }) => measure),
  }
}

const MARK_NOTES = 5

const MIDDLE_LINE = { treble: 4 * 7 + 6, bass: 3 * 7 + 1 } as const

const REACH = 6

export function incipitSteps(piece: Piece, count: number = MARK_NOTES): readonly number[] {
  const kept = STEPS.get(piece)?.get(count)
  if (kept) return kept
  const opening = stepsOf(piece, count, INCIPIT_BARS)
  const steps = opening.length > 0 ? opening : stepsOf(piece, count, ENTRY_BARS)
  STEPS.set(piece, (STEPS.get(piece) ?? new Map()).set(count, steps))
  return steps
}

export const incipitOf = (entry: Entry): readonly number[] =>
  isPiece(entry) ? incipitSteps(entry) : []

const STEPS = new WeakMap<Piece, Map<number, readonly number[]>>()

function stepsOf(piece: Piece, count: number, bars: number): readonly number[] {
  const score = incipitScore(piece, bars)
  const staff = score.staves[0]
  if (!staff) return []
  return score.measures
    .flatMap((measure) => {
      const middle = MIDDLE_LINE[clefIn(measure, staff) === 'bass' ? 'bass' : 'treble']
      return (measure.staves[staff]?.[0]?.events ?? []).flatMap((event) => {
        if (event.kind !== 'notes' || event.notes.length === 0) return []
        const step = Math.max(
          ...event.notes.map((note) => note.octave * 7 + LETTERS.indexOf(note.spelled.letter)),
        )
        return [Math.max(-REACH, Math.min(REACH, step - middle))]
      })
    })
    .slice(0, count)
}
