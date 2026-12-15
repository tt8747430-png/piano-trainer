import type { EventPattern, Pattern } from '@/shared/lib/arrangement'
import { LEFT_FIGURES, RIGHT_FIGURES } from '../content/figures'
import type { LeftFigureId, RightFigureId } from './types'

const WITHOUT_TUNE: EventPattern = {
  id: 'r4',
  rh: RIGHT_FIGURES.r4.figure,
  lh: LEFT_FIGURES.fig.figure,
}

export function figurePattern(id: string, rh: RightFigureId, lh: LeftFigureId): Pattern {
  const right = RIGHT_FIGURES[rh].figure
  const left = LEFT_FIGURES[lh].figure
  return right.kind === 'events'
    ? { id, rh: right, lh: left }
    : { id, rh: right, lh: left, withoutTune: WITHOUT_TUNE }
}
