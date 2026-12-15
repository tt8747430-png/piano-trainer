import { playsKeyTriads, splitsTheBeat, type Figure, type Pattern } from '@/shared/lib/arrangement'
import type { PatternRef } from './own'
import type { PatternChoice } from './accompaniment'
import type { PatternBook } from './book'
import type { FigureEntry } from './types'

const FIGURE_NEEDS = ['tune', 'key', 'simpleTime'] as const
type FigureNeed = (typeof FIGURE_NEEDS)[number]

export interface PatternFit extends Readonly<Record<FigureNeed, boolean>> {
  readonly methodCodes: boolean
  readonly chart?: readonly PatternRef[]
}

const NEEDS: Readonly<Record<FigureNeed, (figure: Figure) => boolean>> = {
  tune: (figure) => figure.kind === 'tune',
  key: playsKeyTriads,
  simpleTime: splitsTheBeat,
}

const unmet = (figures: readonly Figure[], fit: PatternFit): FigureNeed | null =>
  FIGURE_NEEDS.find((need) => !fit[need] && figures.some(NEEDS[need])) ?? null

export const figureNeed = (figure: Figure, fit: PatternFit): FigureNeed | null =>
  unmet([figure], fit)

export const patternNeed = (
  { pattern }: { readonly pattern: Pattern },
  fit: PatternFit,
): FigureNeed | null => unmet([pattern.rh, pattern.lh], fit)

export function playablePattern<Own extends PatternChoice>(
  book: PatternBook,
  named: PatternChoice | undefined,
  own: Own,
  fit: PatternFit,
): Own | PatternRef {
  if (named === undefined || named === 'chart') return own
  const entry = book.get(named)
  return entry && patternNeed(entry, fit) === null ? named : own
}

export function playableFigure<Id extends string>(
  id: Id | undefined,
  figures: Readonly<Record<Id, FigureEntry<Figure>>>,
  fit: PatternFit,
): Id | null {
  return id !== undefined && figureNeed(figures[id].figure, fit) === null ? id : null
}
