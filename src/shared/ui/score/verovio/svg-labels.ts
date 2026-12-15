import { isSingleStaff } from '@/shared/lib/notation'
import type { Extent, ScoreLayout, StaffLabel } from '../layout'
import { textBox } from './svg-glyphs'

function middleOf(boxes: readonly ({ top: number; bottom: number } | undefined)[]): number | null {
  const drawn = boxes.filter((box) => box !== undefined)
  const top = Math.min(...drawn.map((box) => box.top))
  const bottom = Math.max(...drawn.map((box) => box.bottom))
  return drawn.length > 0 ? (top + bottom) / 2 : null
}

export function labelsOf(
  svg: SVGSVGElement,
  at: (box: Extent) => Extent,
  staves: ScoreLayout['staves'],
): StaffLabel[] {
  const piano = middleOf([staves.treble, staves.bass])
  const named: { readonly staves: StaffLabel['staves']; readonly middle: number }[] = [
    ...Object.entries(staves).flatMap(([staff, box]) =>
      isSingleStaff(staff) && box ? [{ staves: staff, middle: (box.top + box.bottom) / 2 }] : [],
    ),
    ...(piano === null ? [] : [{ staves: 'piano' as const, middle: piano }]),
  ]
  return [...svg.querySelectorAll('g.label text')].flatMap((text) => {
    const printed = textBox(text, 'end')
    if (!printed) return []
    const drawn = at(printed)
    const box = { ...drawn, left: Math.max(0, drawn.left) }
    const middle = (box.top + box.bottom) / 2
    const nearest = named.reduce<(typeof named)[number] | undefined>(
      (best, each) =>
        !best || Math.abs(middle - each.middle) < Math.abs(middle - best.middle) ? each : best,
      undefined,
    )
    return nearest ? [{ staves: nearest.staves, ...box }] : []
  })
}
