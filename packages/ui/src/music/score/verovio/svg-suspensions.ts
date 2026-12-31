import { RESOLUTION, suspendedRow } from '@piano/music/notation'
import { numbers, staffSpace } from './svg-glyphs'
import { firstEvent } from './svg-hairpin-ends'
import { SVG } from './svg-namespace'
import { lineEdges } from './svg-words-end'

const TEXT_EMS = 0.5
const SIGN_EMS = 0.26
const MIDDLE_EMS = 0.32
const GAP_SPACES = 0.35
const THICK_SPACES = 0.14
const SHORTEST_SPACES = 0.3

interface Row {
  readonly printed: boolean
  readonly left: number
  readonly right: number
  readonly middle: number
}

const sizeOf = (run: Element): number => numbers(run.getAttribute('font-size'))[0] ?? 0

function rowOf(text: Element): Row {
  const left = Number(text.getAttribute('x'))
  const runs = [...text.querySelectorAll('tspan[font-size]')]
  const width = runs.reduce(
    (sum, run) =>
      sum +
      run.textContent.trim().length *
        sizeOf(run) *
        (run.hasAttribute('font-family') ? SIGN_EMS : TEXT_EMS),
    0,
  )
  const digits = runs.find((run) => !run.hasAttribute('font-family'))
  const height = digits ? sizeOf(digits) * MIDDLE_EMS : 0
  return {
    printed: text.textContent.trim() !== '',
    left,
    right: left + width,
    middle: Number(text.getAttribute('y')) - height,
  }
}

const rowsOf = (harm: Element): Row[] => [...harm.querySelectorAll('g.fb > text')].map(rowOf)

function joined(harm: Element, space: number, middle: number, from: number, to: number) {
  if (to - from < SHORTEST_SPACES * space) return
  const line = harm.ownerDocument.createElementNS(SVG, 'path')
  line.setAttribute('class', 'suspension')
  line.setAttribute(
    'd',
    `M${Math.round(from)} ${Math.round(middle)} L${Math.round(to)} ${Math.round(middle)}`,
  )
  line.setAttribute('stroke', 'currentColor')
  line.setAttribute('stroke-width', String(Math.round(THICK_SPACES * space)))
  harm.append(line)
}

export function drawSuspensions(svg: SVGSVGElement, space = staffSpace(svg)): void {
  const gap = GAP_SPACES * space
  for (const system of svg.querySelectorAll('g.system')) {
    const figures = [...system.querySelectorAll('g.harm')]
    const resolutions = figures.filter((harm) => harm.classList.contains(RESOLUTION))
    const met = new Set<Element>()
    for (const harm of figures) {
      const rows = rowsOf(harm)
      const suspended = rows.flatMap((row, at) =>
        harm.classList.contains(suspendedRow(at)) ? [{ row, at }] : [],
      )
      if (suspended.length === 0) continue
      const end = resolutions.find((each) => each.id.startsWith(`${harm.id}_`))
      const ends = end ? rowsOf(end) : []
      const edge = lineEdges(system)?.end ?? 0
      for (const { row, at } of suspended)
        joined(harm, space, row.middle, row.right + gap, end ? (ends[at]?.left ?? 0) - gap : edge)
      if (!end) continue
      met.add(end)
      harm.append(...end.children)
      end.remove()
    }
    for (const harm of resolutions)
      if (!met.has(harm))
        for (const row of rowsOf(harm).filter(({ printed }) => printed))
          joined(harm, space, row.middle, firstEvent(system), row.left - gap)
  }
}
