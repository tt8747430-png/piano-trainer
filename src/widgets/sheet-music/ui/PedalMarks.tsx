import type { Performance } from '@/shared/lib/arrangement'
import { pedalId } from '@/shared/lib/notation'
import { pedalSpanAt } from '@/shared/lib/schedule'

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
    <style data-slot="pedal-marks">{`[data-slot="score"] #${pedalId(span.from)} { fill: var(--color-ring); color: var(--color-ring); }`}</style>
  )
}
