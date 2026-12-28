import type { Performance, PerformanceNote } from '@piano/music/arrangement'
import type { Tick } from '@piano/music'

export const playedFrom = (performance: Performance, writtenBar: number, fallback: Tick): Tick =>
  performance.bars.find((bar) => bar.written === writtenBar)?.startTick ?? fallback

export const soundingFrom = (
  notes: readonly Pick<PerformanceNote, 'startTick' | 'durationTicks'>[],
  from: Tick,
): Tick => (notes.some((n) => n.startTick + n.durationTicks > from) ? from : 0)
