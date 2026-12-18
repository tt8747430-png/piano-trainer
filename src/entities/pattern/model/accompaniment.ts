import type { ArrangeOptions } from '@/shared/lib/arrangement'
import type { Inversion } from '@/shared/lib/music'
import { figureBook } from './figure-book'
import { followsInversion } from './plays-chord'
import { requirePattern, type Patterns } from './patterns'
import type { LeftFigureId, RightFigureId } from './types'

export interface Accompaniment {
  readonly pattern: string
  readonly rh: RightFigureId | null
  readonly lh: LeftFigureId | null
  readonly inversion: Inversion | null
  readonly nearest: boolean
}

export type PatternChoice = string

export const isPatternChoice = (value: unknown): value is PatternChoice =>
  typeof value === 'string' && value.length > 0

export interface AccompanimentChoice extends Omit<Accompaniment, 'pattern'> {
  readonly pattern: PatternChoice
}

export function accompanimentOptions(
  patterns: Patterns,
  { pattern, rh, lh, inversion, nearest }: Accompaniment,
  chart?: readonly string[],
): Pick<ArrangeOptions, 'pattern' | 'rh' | 'lh' | 'inversion' | 'nearest'> {
  return {
    pattern: requirePattern(patterns, pattern).pattern,
    ...(rh ? { rh: figureBook().rh.get(rh).figure } : {}),
    ...(lh ? { lh: figureBook().lh.get(lh).figure } : {}),
    ...(followsInversion(patterns, { pattern: chart ? 'chart' : pattern, rh }, chart)
      ? { inversion: inversion ?? 0, nearest }
      : {}),
  }
}
