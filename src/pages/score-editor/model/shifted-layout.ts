import type { PieceLayout } from '@/entities/piece'
import { LABEL_REACH } from '@/shared/lib/notation'

const reach = (by: number) => Math.max(-LABEL_REACH, Math.min(LABEL_REACH, by))

export function shiftedLayout(
  layout: PieceLayout | undefined,
  key: string,
  x: number,
  y: number,
): PieceLayout {
  const was = layout ?? {}
  const { [key]: _was, ...kept } = was.labelShifts ?? {}
  const x1 = reach(x)
  const y1 = reach(y)
  const shifts = x1 === 0 && y1 === 0 ? kept : { ...kept, [key]: { x: x1, y: y1 } }
  const { labelShifts: _old, ...rest } = was
  return Object.keys(shifts).length > 0 ? { ...rest, labelShifts: shifts } : rest
}
