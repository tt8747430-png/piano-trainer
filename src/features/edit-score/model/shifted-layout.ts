import type { LayoutFormat } from '@/entities/piece'
import { labelReach } from '@/shared/lib/notation'

export function shiftedLayout(
  layout: LayoutFormat | undefined,
  key: string,
  x: number,
  y: number,
): LayoutFormat {
  const was = layout ?? {}
  const { [key]: _was, ...kept } = was.labelShifts ?? {}
  const x1 = labelReach(x)
  const y1 = labelReach(y)
  const shifts = x1 === 0 && y1 === 0 ? kept : { ...kept, [key]: { x: x1, y: y1 } }
  const { labelShifts: _old, ...rest } = was
  return Object.keys(shifts).length > 0 ? { ...rest, labelShifts: shifts } : rest
}
