import { barMarkId, MID_BARLINE_PREFIX } from '@piano/music/notation'
import { elementsIn } from '../../../lib/elements'
import { numbers } from './svg-glyphs'
import { svgElement } from './svg-namespace'
import { linesOf, spaceOf, stavesIn } from './svg-staves'

interface Stretch {
  readonly top: number
  readonly bottom: number
}

const stretchesOf = (line: Element | null): readonly Stretch[] => {
  const paths = [...(line?.querySelectorAll('path') ?? [])].map((path) =>
    numbers(path.getAttribute('d')),
  )
  const [first] = paths
  return paths.flatMap(([x, top, , bottom]) =>
    x === first?.[0] && top !== undefined && bottom !== undefined ? [{ top, bottom }] : [],
  )
}

const lengthOf = (stretches: readonly Stretch[]) =>
  stretches.reduce((sum, { top, bottom }) => sum + bottom - top, 0)

function partOf(line: Element, staff: Element): Stretch | null {
  const lines = linesOf(staff)
  if (!lines) return null
  const space = spaceOf(staff)
  const middle = (lines.top + lines.bottom) / 2
  return line.classList.contains('tick')
    ? { top: lines.top - space / 2, bottom: lines.top + space / 2 }
    : line.classList.contains('short')
      ? { top: middle - space, bottom: middle + space }
      : null
}

const nthOf = (line: Element) => Number(line.id.split('-')[2])

const endBarline = (measure: Element) => measure.querySelector(':scope > g.barLine')

function joined(stretches: readonly Stretch[]): readonly Stretch[] {
  return stretches
    .toSorted((a, b) => a.top - b.top)
    .reduce<Stretch[]>((runs, next) => {
      const last = runs.at(-1)
      if (last && next.top <= last.bottom + 1)
        runs.splice(-1, 1, { top: last.top, bottom: Math.max(last.bottom, next.bottom) })
      else runs.push(next)
      return runs
    }, [])
}

function strokesOf(line: Element): readonly SVGPathElement[] {
  const dot = line.querySelector('ellipse')
  const paths = [...line.querySelectorAll('path')]
  if (!dot) return paths
  const [first, second] = [...line.querySelectorAll('ellipse')].map((each) =>
    Number(each.getAttribute('cy')),
  )
  const x = Number(dot.getAttribute('cx'))
  return [
    svgElement(line.ownerDocument, 'path', {
      d: `M${x} ${first ?? 0} L${x} ${first ?? 0}`,
      'stroke-width': 2 * Number(dot.getAttribute('rx')),
      'stroke-linecap': 'round',
      'stroke-dasharray': `0 ${(second ?? 0) - (first ?? 0)}`,
    }),
  ]
}

export function partShortBarlines(svg: SVGSVGElement) {
  for (const measure of svg.querySelectorAll('g.measure')) {
    const staves = stavesIn(measure).flatMap((staff) => linesOf(staff) ?? [])
    for (const path of measure.querySelectorAll(':scope > g.barLine > path')) {
      const [, from = 0, , to = 0] = numbers(path.getAttribute('d'))
      const joins = staves.some(({ top, bottom }) => from > top && from < bottom && to > bottom)
      if (joins) path.remove()
    }
  }
}

export function drawMidBarlines(svg: SVGSVGElement) {
  for (const measure of svg.querySelectorAll('g.measure')) {
    const lines = elementsIn(measure, `g.barLine[id^="${MID_BARLINE_PREFIX}-"]`, SVGGElement)
    const placesDrawn = new Set(lines.map(nthOf))
    if (lines.length === 0) continue
    const staves = stavesIn(measure).flatMap((staff) => linesOf(staff) ?? [])
    const system = measure.closest('g.system') ?? svg
    const whole = [...system.querySelectorAll('g.measure')]
      .map((each) => stretchesOf(endBarline(each)))
      .reduce((most, next) => (lengthOf(next) > lengthOf(most) ? next : most), [])
    const bar = Number(measure.id.replace(/^m-/, ''))
    for (const nth of placesDrawn) {
      const [line, ...others] = lines.filter((each) => nthOf(each) === nth)
      if (!line) continue
      const strokes = strokesOf(line)
      const [, top = 0, , bottom = 0] = numbers(strokes[0]?.getAttribute('d') ?? null)
      const own = staves.find((staff) => top <= staff.bottom && bottom >= staff.top)
      const dotted = strokes.some((stroke) => stroke.hasAttribute('stroke-linecap'))
      const full = dotted || (own?.top === top && own.bottom === bottom)
      const inset = dotted && own ? top - own.top : 0
      const parts = stavesIn(measure).flatMap((staff) => partOf(line, staff) ?? [])
      const through = full
        ? joined([...staves, ...whole]).map((run) => ({
            top: run.top + inset,
            bottom: run.bottom - inset,
          }))
        : staves.map((staff) => ({
            top: staff.top + top - (own?.top ?? 0),
            bottom: staff.top + bottom - (own?.top ?? 0),
          }))
      const runs = parts.length > 0 ? parts : through
      line.id = barMarkId(bar, 'barline', nth)
      line.replaceChildren(
        ...strokes.flatMap((stroke) =>
          runs.map((run) => {
            const path = stroke.cloneNode()
            const [x = 0] = numbers(stroke.getAttribute('d'))
            if (path instanceof SVGPathElement)
              path.setAttribute('d', `M${x} ${run.top} L${x} ${run.bottom}`)
            return path
          }),
        ),
      )
      measure.append(line)
      for (const other of others) other.remove()
    }
  }
}
