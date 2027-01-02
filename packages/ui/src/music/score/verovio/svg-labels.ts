import {
  instrumentsInForce,
  isShortStaffName,
  isSingleStaff,
  shortStaffName,
  type Measure,
  type Score,
  type StaffId,
} from '@piano/music/notation'
import type { Extent, ScoreLayout, StaffLabel } from '../layout'
import { textBox } from './svg-glyphs'
import { linesOf, staffOf, stavesIn } from './svg-staves'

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
  extras: readonly StaffId[] = [],
): StaffLabel[] {
  const piano = middleOf([staves.treble, staves.bass])
  const named: { readonly staves: StaffLabel['staves']; readonly middle: number }[] = [
    ...Object.entries(staves).flatMap(([staff, box]) =>
      isSingleStaff(staff) && !extras.includes(staff) && box
        ? [{ staves: staff, middle: (box.top + box.bottom) / 2 }]
        : [],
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

export function nameSystemsByInstrument(
  svg: SVGSVGElement,
  score: Pick<Score, 'instruments'> & {
    readonly measures: readonly Pick<Measure, 'startTick' | 'labels'>[]
  },
) {
  for (const system of svg.querySelectorAll('g.system')) {
    const measure = system.querySelector('g.measure')
    const at = Number(measure?.id.replace('m-', ''))
    if (!measure || !Number.isInteger(at)) continue
    const named = instrumentsInForce(score, at)
    if (named.size === 0) continue
    const staves = stavesIn(measure).flatMap((group) => {
      const lines = linesOf(group)
      return lines ? [{ staff: staffOf(group), middle: (lines.top + lines.bottom) / 2 }] : []
    })
    for (const text of system.querySelectorAll('g.label text, g.labelAbbr text')) {
      const y = Number(text.getAttribute('y'))
      const [nearest] = staves.toSorted((a, b) => Math.abs(a.middle - y) - Math.abs(b.middle - y))
      const name = nearest?.staff ? named.get(nearest.staff) : undefined
      const shown = text.querySelector('tspan.text > tspan') ?? text.querySelector('tspan')
      if (!name || !shown) continue
      shown.textContent =
        (isShortStaffName(shown.textContent) ? shortStaffName(name) : undefined) ?? name
      const others = [...text.querySelectorAll('tspan.text[y]')]
      const heights = [y, ...others.map((line) => Number(line.getAttribute('y')))]
      text.setAttribute('y', String((Math.min(...heights) + Math.max(...heights)) / 2))
      for (const other of [...others, ...text.querySelectorAll('tspan.lb')]) other.remove()
    }
  }
}
