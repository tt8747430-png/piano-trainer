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
    const beside = stood.filter((each) => besides(each, tempo))
    const width = tempo.right - tempo.left
    const blocking = (from: number) => {
      const end = from > tempo.left ? from + width : from
      return beside.find((each) => each.left <= end + gap && each.right + gap > from)
    }
    let from = tempo.left
    for (let next = blocking(from); next; next = blocking(from)) from = next.right + gap
    const by = from - tempo.left
    if (by > 0) shifts[tempo.id] = Math.round(by)
    stood.push({ ...tempo, right: tempo.right + by })
  }
  return shifts
}
