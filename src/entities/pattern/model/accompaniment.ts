import type { ArrangeOptions } from '@/shared/lib/arrangement'
import type { Inversion } from '@/shared/lib/music'
import { LEFT_FIGURES, RIGHT_FIGURES } from '../content/figures'
import type { PatternBook } from './book'
import { followsInversion } from './plays-chord'
import type { PatternRef } from './own'
import type { LeftFigureId, RightFigureId } from './types'

export interface Accompaniment {
  readonly pattern: PatternRef
  readonly rh: RightFigureId | null
  readonly lh: LeftFigureId | null
  readonly inversion: Inversion | null
  readonly nearest: boolean
}

export type PatternChoice = PatternRef | 'chart'

export interface AccompanimentChoice extends Omit<Accompaniment, 'pattern'> {
  readonly pattern: PatternChoice
}

export function accompanimentOptions(
  book: PatternBook,
  { pattern, rh, lh, inversion, nearest }: Accompaniment,
  chart?: readonly PatternRef[],
): Pick<ArrangeOptions, 'pattern' | 'rh' | 'lh' | 'inversion' | 'nearest'> {
  return {
    pattern: book.require(pattern).pattern,
    ...(rh ? { rh: RIGHT_FIGURES[rh].figure } : {}),
    ...(lh ? { lh: LEFT_FIGURES[lh].figure } : {}),
    ...(followsInversion(book, { pattern: chart ? 'chart' : pattern, rh }, chart)
      ? { inversion: inversion ?? 0, nearest }
      : {}),
  }
}
