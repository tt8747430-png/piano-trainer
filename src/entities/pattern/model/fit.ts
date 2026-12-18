import { playsKeyTriads, splitsTheBeat, type Figure, type Pattern } from '@/shared/lib/arrangement'
import type { PatternChoice } from './accompaniment'
import type { Patterns } from './patterns'
import type { HandFigures } from './figure-book'

const FIGURE_NEEDS = ['tune', 'key', 'simpleTime'] as const
type FigureNeed = (typeof FIGURE_NEEDS)[number]

export interface PatternFit extends Readonly<Record<FigureNeed, boolean>> {
  readonly methodCodes: boolean
  readonly chart?: readonly string[]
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

export function playablePattern(
  patterns: Patterns,
  named: PatternChoice | undefined,
  usual: PatternChoice,
  fit: PatternFit,
): PatternChoice {
  if (named === undefined || named === 'chart') return usual
  const entry = patterns.item(named)
  return entry && patternNeed(entry, fit) === null ? named : usual
}

export function playableFigure(
  id: string | undefined,
  figures: HandFigures<Figure>,
  fit: PatternFit,
): string | null {
  return id !== undefined && figureNeed(figures.get(id).figure, fit) === null ? id : null
}
