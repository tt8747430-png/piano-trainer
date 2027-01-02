import { isStaffId, type Measure, type Score, type StaffId } from './types'

export function instrumentsInForce(
  {
    measures,
    instruments = {},
  }: Pick<Score, 'instruments'> & {
    readonly measures: readonly Pick<Measure, 'startTick' | 'labels'>[]
  },
  at: number,
): ReadonlyMap<StaffId, string> {
  const start = measures[at]?.startTick ?? Infinity
  const named = new Map<StaffId, string>()
  for (const [staff, name] of Object.entries(instruments))
    if (isStaffId(staff) && name) named.set(staff, name)
  for (const measure of measures.slice(0, at + 1))
    for (const label of measure.labels ?? [])
      if (label.kind === 'instrument' && label.tick <= start) named.set(label.staff, label.text)
  return named
}
