import type { Performance } from '@piano/music/arrangement'
import type { Tick } from '@piano/music'

export function groupOfTick(performance: Performance, tick: Tick): number | null {
  const index = performance.beatGroups.findLastIndex((group) => group.tick <= tick)
  return index < 0 ? null : index
}
