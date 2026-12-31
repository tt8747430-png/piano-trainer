import type { Tick } from '@piano/music'
import { barsOf, totalTicks, type Draft } from '@/entities/piece'

export const roomBefore = (stop: Tick | null, at: Tick, ticks: Tick): Tick =>
  stop !== null && stop > at ? Math.min(ticks, stop - at) : ticks

export function stopCarried(before: Draft, after: Draft, stop: Tick): Tick {
  const was = barsOf(before)
  const now = barsOf(after)
  const index = was.findLastIndex(({ start }) => start <= stop)
  const from = was[index]
  if (!from) return stop
  const to = was.length === now.length ? now[index] : now.find(({ bar }) => bar === from.bar)
  if (!to) return Math.min(stop, totalTicks(after))
  const into = stop - from.start
  const grown = into > 0 ? to.bar.ticks - from.bar.ticks : 0
  return Math.max(to.start, stop - from.start + to.start + grown)
}
