import { SVG } from './svg-namespace'
import { staffSpace } from './svg-glyphs'

const MOVED_ALONG = ['hairpin', 'octave', 'bracketSpan', 'lv', 'gliss']
  .map((line) => `g.${line}[data-ho]`)
  .join(', ')
const MOVED_UP = 'g.gliss[data-vo], g.arpeg[data-vo]:has(> rect)'

const LINE_STYLES = [
  'line',
  'line-dashed',
  'line-arrow',
  'line-dashed-arrow',
  'line-wavy',
  'line-thick',
  'line-widening',
  'line-narrowing',
] as const
const THICK = 5

const turnsRight = (hook: Element) => {
  const [first, , , , last] =
    hook
      .getAttribute('points')
      ?.match(/-?\d+(?:\.\d+)?/g)
      ?.map(Number) ?? []
  return first !== undefined && last !== undefined && last > first
}

function openBrackets(svg: SVGSVGElement) {
  for (const hook of svg.querySelectorAll('g.bracketSpan.bracket-start polyline'))
    if (!turnsRight(hook)) hook.remove()
  for (const hook of svg.querySelectorAll('g.bracketSpan.bracket-end polyline'))
    if (turnsRight(hook)) hook.remove()
}

function wedgeLines(svg: SVGSVGElement) {
  for (const style of ['line-widening', 'line-narrowing'] as const) {
    const parts = new Map<string, { path: Element; from: number; to: number; y: number }[]>()
    for (const group of svg.querySelectorAll(`g.bracketSpan.${style}`)) {
      const id = group.id || [...group.classList].find((each) => each.startsWith('id-'))?.slice(3)
      for (const path of group.querySelectorAll('path')) {
        const ends = endsOf(path.getAttribute('d'))
        if (!id || !ends) continue
        parts.set(id, [...(parts.get(id) ?? []), { path, from: ends.x1, to: ends.x2, y: ends.y }])
      }
    }
    for (const pieces of parts.values()) {
      const whole = pieces.reduce((sum, { from, to }) => sum + to - from, 0)
      let done = 0
      for (const { path, from, to, y } of pieces) {
        const size = Number(path.getAttribute('stroke-width') ?? 18) * (THICK / 2)
        const halfAt = (along: number) =>
          size * (style === 'line-widening' ? along / whole : 1 - along / whole)
        const start = halfAt(done)
        done += to - from
        const end = halfAt(done)
        path.setAttribute(
          'd',
          `M${from} ${y - start} L${to} ${y - end} L${to} ${y + end} L${from} ${y + start} Z`,
        )
        path.setAttribute('fill', 'currentColor')
        path.setAttribute('stroke-width', '0')
      }
    }
  }
}

const endsOf = (d: string | null) => {
  const [x1, y, x2] = (d ?? '').match(/-?\d+(?:\.\d+)?/g)?.map(Number) ?? []
  return x1 === undefined || y === undefined || x2 === undefined ? null : { x1, y, x2 }
}

function wave(x1: number, x2: number, y: number, size: number): string {
  const half = size * 5
  const steps = Math.max(2, Math.round((x2 - x1) / half))
  const step = (x2 - x1) / steps
  const turns = Array.from({ length: steps }, (_, i) => {
    const side = i % 2 === 0 ? -1 : 1
    return `Q${x1 + step * (i + 0.5)} ${y + side * size * 4} ${x1 + step * (i + 1)} ${y}`
  })
  return `M${x1} ${y} ${turns.join(' ')}`
}

export function shiftLines(svg: SVGSVGElement, space = staffSpace(svg)) {
  const by = (line: Element, name: string) =>
    (Number.parseFloat(line.getAttribute(name) ?? '0') * space) / 2
  for (const line of svg.querySelectorAll(`${MOVED_ALONG}, ${MOVED_UP}`)) {
    const up = line.matches(MOVED_UP) ? by(line, 'data-vo') : 0
    line.setAttribute('transform', `translate(${by(line, 'data-ho')}, ${0 - up})`)
  }
}

export function restyleLines(svg: SVGSVGElement) {
  openBrackets(svg)
  wedgeLines(svg)
  for (const group of svg.querySelectorAll('g.bracketSpan')) {
    const style = LINE_STYLES.find((each) => group.classList.contains(each))
    if (!style) continue
    for (const hook of group.querySelectorAll('polyline')) hook.remove()
    for (const path of group.querySelectorAll('path')) {
      const ends = endsOf(path.getAttribute('d'))
      if (!ends) continue
      const { x1, y, x2 } = ends
      const size = Number(path.getAttribute('stroke-width') ?? 18)
      if (style === 'line-thick') path.setAttribute('stroke-width', String(size * THICK))
      if (style === 'line-wavy') {
        path.setAttribute('d', wave(x1, x2, y, size))
        path.setAttribute('fill', 'none')
        path.setAttribute('stroke-linecap', 'round')
        continue
      }
      if (style === 'line-dashed' || style === 'line-dashed-arrow')
        path.setAttribute('stroke-dasharray', `${size * 4} ${size * 3}`)
      if (style === 'line-arrow' || style === 'line-dashed-arrow') {
        const head = size * 6
        path.setAttribute('d', `M${x1} ${y} L${x2 - head} ${y}`)
        const arrow = svg.ownerDocument.createElementNS(SVG, 'polygon')
        arrow.setAttribute(
          'points',
          `${x2},${y} ${x2 - head},${y - head / 2} ${x2 - head},${y + head / 2}`,
        )
        arrow.setAttribute('fill', 'currentColor')
        group.append(arrow)
      }
    }
  }
}
