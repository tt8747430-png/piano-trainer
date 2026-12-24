import type { Performance } from '@/shared/lib/arrangement'
import { opensOnPickup, printedBarNumber, type BarMarks } from '@/shared/lib/music'

export const writtenBarOf = (performance: Performance, played: number): number =>
  performance.bars[played]?.written ?? played

export function writtenBarAt(performance: Performance, beatGroup: number): number {
  return writtenBarOf(performance, performance.beatGroups[beatGroup]?.bar ?? 0)
}

export function firstPlayedBar(performance: Performance, written: number): number | null {
  const played = performance.bars.findIndex((_, i) => writtenBarOf(performance, i) === written)
  return played < 0 ? null : played
}

export function beatGroupInBar(performance: Performance, written: number): number | null {
  const played = firstPlayedBar(performance, written)
  if (played === null) return null
  const group = performance.beatGroups.findIndex((each) => each.bar >= played)
  return group < 0 ? null : group
}

export function writtenBarMarks(performance: Performance): readonly BarMarks[] {
  const marks = new Map<number, BarMarks>()
  performance.bars.forEach((bar, played) => {
    const written = writtenBarOf(performance, played)
    if (!marks.has(written)) marks.set(written, bar)
  })
  const length = Math.max(-1, ...marks.keys()) + 1
  return Array.from({ length }, (_, written) => marks.get(written) ?? {})
}

export function printedBars(performance: Performance): readonly number[] {
  const marks = writtenBarMarks(performance)
  const pickup = opensOnPickup(performance.bars, performance.meter)
  return performance.bars.map((_, played) =>
    printedBarNumber(marks, writtenBarOf(performance, played), pickup),
  )
}
