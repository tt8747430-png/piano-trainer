import type { Performance } from '@piano/music/arrangement'
import { pedalId } from '@piano/music/notation'
import { pedalSpanAt } from '@/shared/lib/schedule'
import { SLOT_HOOK } from '@piano/ui/lib'

export function PedalMarks({
  performance,
  current,
}: {
  performance: Pick<Performance, 'pedal' | 'beatGroups'>
  current: number
}) {
  const tick = performance.beatGroups[current]?.tick
  const span = tick === undefined ? null : pedalSpanAt(performance.pedal, tick)
  if (span === null) return null
  return (
    <style data-slot="pedal-marks">{`${SLOT_HOOK.is('score')} #${pedalId(span.from)} { fill: var(--color-chosen-edge); color: var(--color-chosen-edge); }`}</style>
  )
}
