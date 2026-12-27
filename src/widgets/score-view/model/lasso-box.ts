import type { LassoBox } from '@/features/edit-score'

export interface LassoPoint {
  readonly x: number
  readonly y: number
}

const CLOSED = 1 / 3

const around = (points: readonly LassoPoint[]): LassoBox => {
  const xs = points.map((point) => point.x)
  const ys = points.map((point) => point.y)
  return {
    left: Math.min(...xs),
    top: Math.min(...ys),
    right: Math.max(...xs),
    bottom: Math.max(...ys),
  }
}

export function lassoBox(path: readonly [LassoPoint, ...LassoPoint[]]): LassoBox {
  const drag = around([path[0], path.at(-1) ?? path[0]])
  const loop = around(path)
  const closed =
    drag.right - drag.left < (loop.right - loop.left) * CLOSED &&
    drag.bottom - drag.top < (loop.bottom - loop.top) * CLOSED
  return closed ? loop : drag
}
