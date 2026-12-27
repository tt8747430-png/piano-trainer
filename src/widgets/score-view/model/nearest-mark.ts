import type { Extent, Marked } from '@/shared/ui/score'

export const distanceTo = (box: Extent, x: number, y: number): number =>
  Math.hypot(Math.max(box.left - x, 0, x - box.right), Math.max(box.top - y, 0, y - box.bottom))

export function nearestMark(
  pressed: Marked,
  marks: readonly Marked[],
  x: number,
  y: number,
): Marked {
  if (pressed.arc) return pressed
  return marks.reduce(
    (nearest, mark) =>
      !mark.arc && distanceTo(mark, x, y) < distanceTo(nearest, x, y) ? mark : nearest,
    pressed,
  )
}
