import type { Performance } from '@/shared/lib/arrangement'
import type { Tick } from '@/shared/lib/music'

export const playedFrom = (performance: Performance, writtenBar: number, fallback: Tick): Tick =>
  performance.bars.find((bar) => bar.written === writtenBar)?.startTick ?? fallback

export function writtenTicks(
  performance: Performance,
  starts: readonly Tick[],
): (tick: Tick) => Tick {
  return (tick) => {
    const bar = performance.bars.findLast((each) => each.startTick <= tick)
    if (!bar || bar.written === undefined) return tick
    return (starts[bar.written] ?? bar.startTick) + tick - bar.startTick
  }
}
