import { incipitSteps } from './incipit'
import { catalogEntries } from './selectors'
import { isPiece } from './types'

const BETWEEN_MARKS_MS = 30

export function readyMarks(): void {
  const pieces = catalogEntries().filter(isPiece)
  const next = (at: number) => {
    const piece = pieces[at]
    if (!piece) return
    incipitSteps(piece)
    setTimeout(next, BETWEEN_MARKS_MS, at + 1)
  }
  next(0)
}
