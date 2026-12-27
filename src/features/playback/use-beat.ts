import { useCallback, useMemo, useSyncExternalStore } from 'react'
import type { Performance } from '@piano/music/arrangement'
import { beatAt, type PlayedBeat } from './beats'
import type { Tick } from '@piano/music'

export function useBeat(
  performance: Performance,
  beatGroup: number,
  clock: (() => Tick | null) | null,
): PlayedBeat {
  const cursor = performance.beatGroups[beatGroup]?.tick ?? 0
  const everyFrame = useCallback(
    (look: () => void) => {
      if (!clock) return () => {}
      let frame = requestAnimationFrame(function follow() {
        look()
        frame = requestAnimationFrame(follow)
      })
      return () => cancelAnimationFrame(frame)
    },
    [clock],
  )
  const start = useSyncExternalStore(
    everyFrame,
    () => beatAt(performance, clock?.() ?? cursor).startTick,
  )
  return useMemo(() => beatAt(performance, start), [performance, start])
}
