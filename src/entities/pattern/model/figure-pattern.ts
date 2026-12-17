import type { Pattern } from '@/shared/lib/arrangement'
import { figureBook } from './figure-book'
import type { LeftFigureId, RightFigureId } from './types'

export function figurePattern(id: string, rh: RightFigureId, lh: LeftFigureId): Pattern {
  const figures = figureBook()
  const right = figures.rh.get(rh).figure
  const left = figures.lh.get(lh).figure
  return right.kind === 'events'
    ? { id, rh: right, lh: left }
    : { id, rh: right, lh: left, withoutTune: figures.withoutTune() }
}
