import type { Performance } from '@/shared/lib/arrangement'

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
