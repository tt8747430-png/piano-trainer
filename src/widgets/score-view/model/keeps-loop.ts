import type { BarRange } from '@/features/playback'

export function keepsLoop(loop: BarRange, bar: number | undefined): boolean {
  return bar !== undefined && bar >= loop.first && bar <= loop.last
}
