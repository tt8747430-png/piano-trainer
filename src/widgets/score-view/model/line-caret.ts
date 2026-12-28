import type { Tick } from '@piano/music'
import type { StaffId } from '@piano/music/notation'
import { leftAt, type ScoreLayout } from '@piano/ui/score'

export interface LineCaret {
  readonly tick: Tick
  readonly onNote: boolean
  readonly writes: boolean
}

export const writingX = (
  layout: ScoreLayout,
  caret: LineCaret | null,
  staff: StaffId | undefined,
): number | null =>
  caret?.writes && !caret.onNote && staff !== undefined ? leftAt(layout, caret.tick, [staff]) : null
