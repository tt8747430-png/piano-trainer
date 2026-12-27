import { arcPoint, type Arc, type Extent, type Head } from './layout'

const ARC_STEPS = 4

interface DrawnAbove {
  readonly marks?: readonly (Extent & { readonly arc?: Arc })[]
  readonly heads?: readonly Pick<Head, keyof Extent | 'accid'>[]
  readonly graces?: readonly Pick<Head, keyof Extent | 'accid'>[]
  readonly columns?: readonly Extent[]
  readonly rests?: readonly Extent[]
  readonly barMarks?: readonly Extent[]
  readonly tuplets?: readonly Extent[]
}

function drawnOver(layout: DrawnAbove, left: number, right: number): Extent[] {
  const marks = (layout.marks ?? []).flatMap((mark): Extent[] => {
    const { arc } = mark
    if (!arc) return [mark]
    const [start, , , end] = arc
    const from = Math.max(left, start.x)
    const to = Math.min(right, end.x)
    if (from > to) return []
    const heights = Array.from(
      { length: ARC_STEPS + 1 },
      (_, step) =>
        arcPoint(arc, (from + ((to - from) * step) / ARC_STEPS - start.x) / (end.x - start.x)).y,
    )
    return [{ left: from, right: to, top: Math.min(...heights), bottom: Math.max(...heights) }]
  })
  const heads = [...(layout.heads ?? []), ...(layout.graces ?? [])]
  return [
    ...marks,
    ...heads,
    ...heads.flatMap((head) => (head.accid ? [head.accid] : [])),
    ...(layout.columns ?? []),
    ...(layout.rests ?? []),
    ...(layout.barMarks ?? []),
    ...(layout.tuplets ?? []),
  ].filter((drawn) => drawn.left < right && drawn.right > left)
}

export function clearAbove(
  layout: DrawnAbove,
  box: { readonly left: number; readonly right: number; readonly height: number },
  bottom: number,
  gap: number,
): number {
  const lowestFirst = drawnOver(layout, box.left - gap, box.right + gap).sort(
    (a, b) => b.bottom - a.bottom,
  )
  return lowestFirst.reduce(
    (at, drawn) =>
      drawn.top < at + gap && drawn.bottom > at - box.height - gap ? drawn.top - gap : at,
    bottom,
  )
}
