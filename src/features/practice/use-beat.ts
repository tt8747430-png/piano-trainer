import { useCallback, useMemo, useSyncExternalStore } from 'react'
import type { Performance } from '@/shared/lib/arrangement'
import { beatAt, type PlayedBeat } from './beats'
import type { Practice } from './use-practice'

export function useBeat(
  performance: Performance,
  practice: Pick<Practice, 'state' | 'clock'>,
): PlayedBeat {
  const { clock } = practice
  const cursor = performance.beatGroups[practice.state.beatGroup]?.tick ?? 0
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
