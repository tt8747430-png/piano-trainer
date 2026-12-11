import type { BarRange } from '@/features/practice'

export function keepsLoop(loop: BarRange, bar: number | undefined): boolean {
  return bar !== undefined && bar >= loop.first && bar <= loop.last
}
