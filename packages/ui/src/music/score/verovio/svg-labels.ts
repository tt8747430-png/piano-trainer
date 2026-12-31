import {
  instrumentsInForce,
  isSingleStaff,
  type Measure,
  type StaffId,
} from '@piano/music/notation'
import type { Extent, ScoreLayout, StaffLabel } from '../layout'
import { numbers, textBox } from './svg-glyphs'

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

const staffMiddle = (staff: Element): number => {
  const ys = [...staff.children]
    .filter((child) => child.tagName === 'path')
    .flatMap((line) => numbers(line.getAttribute('d')).filter((_, at) => at % 2 === 1))
  return ys.length === 0 ? NaN : (Math.min(...ys) + Math.max(...ys)) / 2
}

export function nameSystemsByInstrument(
  svg: SVGSVGElement,
  score: {
    readonly measures: readonly Pick<Measure, 'startTick' | 'labels'>[]
    readonly staves: readonly StaffId[]
  },
) {
  if (!score.measures.some((measure) => measure.labels?.some((each) => each.kind === 'instrument')))
    return
  for (const system of svg.querySelectorAll('g.system')) {
    const measure = system.querySelector('g.measure')
    const at = Number(measure?.id.replace('m-', ''))
    if (!measure || !Number.isInteger(at)) continue
    const named = instrumentsInForce(score.measures, at)
    if (named.size === 0) continue
    const middles = [...measure.querySelectorAll(':scope > g.staff')].map(staffMiddle)
    for (const text of system.querySelectorAll('g.label text, g.labelAbbr text')) {
      const y = Number(text.getAttribute('y'))
      const nearest = middles.reduce(
        (best, middle, index) =>
          Math.abs(middle - y) < Math.abs((middles[best] ?? Infinity) - y) ? index : best,
        0,
      )
      const staff = score.staves[nearest]
      const name = staff === undefined ? undefined : named.get(staff)
      const shown = text.querySelector('tspan.text > tspan') ?? text.querySelector('tspan')
      if (name && shown) shown.textContent = name
    }
  }
}
