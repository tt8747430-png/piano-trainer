import { glyphBox, numbers, staffSpace } from './svg-glyphs'
import { SVG } from './svg-namespace'

const LINE = 0.13
const STROKE = 1
const STEPS = 65
const BRACKET = { reach: 0.7, hook: 0.25, clear: 0.12 } as const

interface Point {
  readonly x: number
  readonly y: number
}

const between = (a: Point, b: Point): Point => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 })

const distance = (a: Point, b: Point): number => Math.hypot(b.x - a.x, b.y - a.y)

function line(svg: SVGSVGElement, name: string, d: string, space: number): SVGPathElement {
  const path = svg.ownerDocument.createElementNS(SVG, 'path')
  path.setAttribute('class', name)
  path.setAttribute('d', d)
  path.setAttribute('fill', 'none')
  path.setAttribute('stroke', 'currentColor')
  path.setAttribute('stroke-width', String(LINE * space))
  return path
}

function centreLine(slur: Element): readonly Point[] {
  const values = numbers(slur.querySelector('path')?.getAttribute('d') ?? null)
  const points = values.flatMap((x, i): Point[] => {
    const y = values[i + 1]
    return i % 2 === 0 && y !== undefined ? [{ x, y }] : []
  })
  const [from, rise, fall, to, back, forth] = points
  if (!from || !rise || !fall || !to) return []
  const near = forth ? between(rise, forth) : rise
  const far = back ? between(fall, back) : fall
  return Array.from({ length: STEPS + 1 }, (_, step) => {
    const t = step / STEPS
    const on = (axis: 'x' | 'y') =>
      (1 - t) ** 3 * from[axis] +
      3 * (1 - t) ** 2 * t * near[axis] +
      3 * (1 - t) * t ** 2 * far[axis] +
      t ** 3 * to[axis]
    return { x: on('x'), y: on('y') }
  })
}

const steps = (points: readonly Point[]) =>
  points.slice(1).map((to, i) => {
    const from = points[i] ?? to
    return { from, to, length: distance(from, to) }
  })

const lengthOf = (points: readonly Point[]): number =>
  steps(points).reduce((sum, { length }) => sum + length, 0)

function middleOf(points: readonly Point[]) {
  let left = lengthOf(points) / 2
  for (const { from, to, length } of steps(points)) {
    if (length > 0 && left <= length) {
      const along = { x: (to.x - from.x) / length, y: (to.y - from.y) / length }
      return { at: { x: from.x + along.x * left, y: from.y + along.y * left }, along }
    }
    left -= length
  }
  return null
}

const slurId = (slur: Element): string =>
  slur.id || ([...slur.classList].find((name) => name.startsWith('id-'))?.slice(3) ?? '')

interface SlurPart {
  readonly svg: SVGSVGElement
  readonly slur: Element
  readonly points: readonly Point[]
  readonly length: number
}

export function strokeSlurs(svgs: readonly SVGSVGElement[]) {
  const longest = new Map<string, SlurPart>()
  for (const svg of svgs)
    for (const slur of svg.querySelectorAll('g.slur.editorial')) {
      const points = centreLine(slur)
      const part = { svg, slur, points, length: lengthOf(points) }
      const id = slurId(slur)
      if (part.length > (longest.get(id)?.length ?? 0)) longest.set(id, part)
    }
  for (const { svg, slur, points } of longest.values()) {
    const middle = middleOf(points)
    if (!middle) continue
    const { at, along } = middle
    const space = staffSpace(svg)
    const half = (STROKE * space) / 2
    const [x, y] = [along.y * half, along.x * half]
    slur.append(
      line(svg, 'slur-stroke', `M${at.x - x} ${at.y + y} L${at.x + x} ${at.y - y}`, space),
    )
  }
}

export function squareHeadBrackets(svg: SVGSVGElement) {
  const space = staffSpace(svg)
  for (const notehead of svg.querySelectorAll('g.note.square-bracketed > g.notehead')) {
    const [head, ...round] = notehead.querySelectorAll(':scope > use')
    const box = glyphBox(head, space)
    if (!box || round.length === 0) continue
    const y = (box.top + box.bottom) / 2
    const [top, bottom] = [y - BRACKET.reach * space, y + BRACKET.reach * space]
    const bracket = (edge: number, outward: -1 | 1) => {
      const tip = edge + outward * BRACKET.clear * space
      const back = tip + outward * BRACKET.hook * space
      return line(
        svg,
        'head-bracket',
        `M${tip} ${top} L${back} ${top} L${back} ${bottom} L${tip} ${bottom}`,
        space,
      )
    }
    for (const each of round) each.remove()
    notehead.append(bracket(box.left, -1), bracket(box.right, 1))
  }
}
