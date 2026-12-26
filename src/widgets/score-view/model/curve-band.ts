import { arcPoint, type Arc } from '@/shared/ui/score'
import type { TargetBox } from './target-box'

const STEPS = 12

export function curveBand(arc: Arc, box: TargetBox, reach: number): string {
  const along = Array.from({ length: STEPS + 1 }, (_, step) => arcPoint(arc, step / STEPS))
  const corner = (x: number, y: number) =>
    `${(x - box.left).toFixed(1)}px ${(y - box.top).toFixed(1)}px`
  const over = along.map(({ x, y }) => corner(x, y - reach))
  const under = along.map(({ x, y }) => corner(x, y + reach)).reverse()
  return `polygon(${[...over, ...under].join(', ')})`
}
