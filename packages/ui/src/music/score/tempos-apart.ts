import type { Extent } from './layout'

interface Placed extends Extent {
  readonly id: string
}

export type Shifts = Readonly<Record<string, number>>

const besides = (one: Extent, other: Extent) => one.top < other.bottom && one.bottom > other.top

export function shiftsApart(
  headings: readonly Extent[],
  tempos: readonly Placed[],
  gap: number,
): Shifts {
  const shifts: Record<string, number> = {}
  const stood = [...headings]
  for (const tempo of [...tempos].sort((one, other) => one.left - other.left)) {
    const from = Math.max(
      tempo.left,
      ...stood
        .filter((before) => before.left <= tempo.left + gap && besides(before, tempo))
        .map((before) => before.right + gap),
    )
    const by = from - tempo.left
    if (by > 0) shifts[tempo.id] = Math.round(by)
    stood.push({ ...tempo, right: tempo.right + by })
  }
  return shifts
}
