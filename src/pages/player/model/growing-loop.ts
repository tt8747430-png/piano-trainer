import type { BarRange } from '@/features/playback'

export const LOOP_GROWTHS = ['before', 'after'] as const
export type LoopGrowth = (typeof LOOP_GROWTHS)[number]

export function grownLoop(loop: BarRange | null, growth: LoopGrowth, bars: number): BarRange {
  const last = bars - 1
  if (loop === null) return growth === 'before' ? { first: last, last } : { first: 0, last: 0 }
  return growth === 'before'
    ? { ...loop, first: Math.max(0, loop.first - 1) }
    : { ...loop, last: Math.min(last, loop.last + 1) }
}
