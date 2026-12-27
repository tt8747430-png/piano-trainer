import { staffSpace } from './svg-glyphs'

const NS = 'http://www.w3.org/2000/svg'

const MOVED_ALONG = ['hairpin', 'octave', 'bracketSpan', 'lv', 'gliss']
  .map((line) => `g.${line}[data-ho]`)
  .join(', ')
const MOVED_UP = 'g.gliss[data-vo], g.arpeg[data-vo]:has(> rect)'

const LINE_STYLES = ['line', 'line-dashed', 'line-arrow', 'line-dashed-arrow', 'line-wavy'] as const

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
  for (const group of svg.querySelectorAll('g.bracketSpan')) {
    const style = LINE_STYLES.find((each) => group.classList.contains(each))
    if (!style) continue
    for (const hook of group.querySelectorAll('polyline')) hook.remove()
    for (const path of group.querySelectorAll('path')) {
      const ends = endsOf(path.getAttribute('d'))
      if (!ends) continue
      const { x1, y, x2 } = ends
      const size = Number(path.getAttribute('stroke-width') ?? 18)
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
        const arrow = svg.ownerDocument.createElementNS(NS, 'polygon')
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
