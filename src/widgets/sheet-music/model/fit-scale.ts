import type { StaffId } from '@/shared/lib/notation'
import type { ScoreLayout } from '@/shared/ui/score'

export const FINGERS = 36
export const SHEET_SCALE = { min: 0.4, max: 1.6 } as const
const BUSY_BAR = 360

export function fitScale(
  room: { width: number; height: number },
  natural: number,
  bar: number = BUSY_BAR,
  row: (scale: number) => number = () => 0,
): number {
  if (room.width <= 0 || natural <= 0) return 1
  const most = Math.min(SHEET_SCALE.max, Math.max(1, room.width / (2 * bar)))
  let scale = room.height / natural
  let before = scale
  for (let step = 0; step < 6; step++) {
    before = scale
    scale = (room.height - row(scale)) / natural
  }
  return Math.min(most, Math.max(SHEET_SCALE.min, Math.min(scale, before)))
}

export function systemFit({
  room,
  natural,
  labels,
  most = 1,
}: {
  room: number
  natural: number
  labels: number
  most?: number
}): number {
  if (room <= 0 || natural <= 0) return most
  return Math.min(most, Math.max(SHEET_SCALE.min, (room - labels) / natural))
}

export function engravedHeight(
  layout: Pick<ScoreLayout, 'height' | 'staves'>,
  staves: readonly StaffId[],
  read: readonly StaffId[],
  scale: number,
): number | undefined {
  if (layout.height <= 0 || scale <= 0) return undefined
  const lowest = staves.at(-1)
  const last = read.at(-1)
  const under =
    lowest === undefined || last === undefined || last === lowest
      ? 0
      : (layout.staves[lowest]?.bottom ?? 0) - (layout.staves[last]?.bottom ?? 0)
  return (layout.height - Math.max(0, under)) / scale
}

export function widestBar(layout: ScoreLayout, scale: number): number | undefined {
  if (layout.measures.length === 0 || scale <= 0) return undefined
  return Math.max(...layout.measures.map((bar) => (bar.x + bar.width - bar.notes) / scale))
}
