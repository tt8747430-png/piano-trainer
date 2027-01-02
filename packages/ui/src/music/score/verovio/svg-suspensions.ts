import { RESOLUTION, SUSPENSION_HELD, suspendedRow } from '@piano/music/notation'
import { sizeOf } from './svg-glyphs'
import { firstEvent } from './svg-hairpin-ends'
import { svgElement } from './svg-namespace'
import { linesOf, spaceOf, stavesIn } from './svg-staves'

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
  harm.append(
    svgElement(harm.ownerDocument, 'path', {
      class: 'suspension',
      d: `M${Math.round(from)} ${Math.round(middle)} L${Math.round(to)} ${Math.round(middle)}`,
      stroke: 'currentColor',
      'stroke-width': Math.round(THICK_SPACES * space),
    }),
  )
}

export function drawSuspensions(svg: SVGSVGElement): void {
  for (const system of svg.querySelectorAll('g.system')) {
    const figures = [...system.querySelectorAll('g.harm')]
    const resolutions = figures.filter((harm) => harm.classList.contains(RESOLUTION))
    const met = new Set<Element>()
    for (const harm of figures) {
      const space = spaceOf(harm)
      const gap = GAP_SPACES * space
      const rows = rowsOf(harm)
      const suspended = rows.flatMap((row, at) =>
        harm.classList.contains(suspendedRow(at)) ? [{ row, at }] : [],
      )
      if (suspended.length === 0) continue
      const end = resolutions.find((each) => each.id.startsWith(`${harm.id}_`))
      const ends = end ? rowsOf(end) : []
      const edge = linesOf(...stavesIn(system))?.right ?? 0
      const held = harm.classList.contains(SUSPENSION_HELD)
      for (const { row, at } of suspended)
        joined(
          harm,
          space,
          row.middle,
          held ? firstEvent(system) : row.right + gap,
          end ? (ends[at]?.left ?? 0) - gap : edge,
        )
      if (held) harm.querySelector('g.fb')?.remove()
      if (!end) continue
      met.add(end)
      harm.append(...end.children)
      end.remove()
    }
    for (const harm of resolutions)
      if (!met.has(harm))
        for (const row of rowsOf(harm).filter(({ printed }) => printed)) {
          const space = spaceOf(harm)
          joined(harm, space, row.middle, firstEvent(system), row.left - GAP_SPACES * space)
        }
  }
}
