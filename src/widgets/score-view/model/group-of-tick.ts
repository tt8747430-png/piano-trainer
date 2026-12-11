import type { Performance } from '@/shared/lib/arrangement'
import type { Tick } from '@/shared/lib/music'

export function groupOfTick(performance: Performance, tick: Tick): number | null {
  const index = performance.beatGroups.findLastIndex((group) => group.tick <= tick)
  return index < 0 ? null : index
}
