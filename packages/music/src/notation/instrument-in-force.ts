import type { Measure, StaffId } from './types'

export function instrumentsInForce(
  measures: readonly Pick<Measure, 'startTick' | 'labels'>[],
  at: number,
): ReadonlyMap<StaffId, string> {
  const start = measures[at]?.startTick ?? Infinity
  const named = new Map<StaffId, string>()
  for (const measure of measures.slice(0, at + 1))
    for (const label of measure.labels ?? [])
      if (label.kind === 'instrument' && label.tick <= start) named.set(label.staff, label.text)
  return named
}
