import { glyphBox, numbers } from './svg-glyphs'
import { spaceOf } from './svg-staves'
import { lineIdOf } from './svg-line-pieces'
import { svgElement } from './svg-namespace'

interface Edge {
  readonly x: number
  readonly y: number
}

export function edgesOf(polygon: SVGPolygonElement): readonly Edge[] {
  return (polygon.getAttribute('points') ?? '')
    .trim()
    .split(/\s+/)
    .map((pair) => {
      const [x = 0, y = 0] = pair.split(',').map(Number)
      return { x, y }
    })
}

const FEATHER_LEVELS = 3

const along = (from: Edge, to: Edge, x: number) =>
  to.x === from.x ? from.y : from.y + ((to.y - from.y) * (x - from.x)) / (to.x - from.x)

export function beamAcross(beam: Element, left: number, right: number) {
  const heights = [...beam.querySelectorAll('polygon')].flatMap((polygon) => {
    const [a, b, c, d] = edgesOf(polygon)
    if (!a || !b || !c || !d || a.x > right || b.x < left) return []
    const ends = [Math.max(left, a.x), Math.min(right, b.x)]
    return ends.flatMap((x) => [along(a, b, x), along(d, c, x)])
  })
  return { top: Math.min(...heights), bottom: Math.max(...heights) }
}

export function drawStemlets(svg: SVGSVGElement) {
  for (const beam of svg.querySelectorAll('g.beam')) {
    const rests = [...beam.querySelectorAll(':scope > g.rest')]
    const primary = [...beam.children].find(
      (child): child is SVGPolygonElement => child.tagName.toLowerCase() === 'polygon',
    )
    if (rests.length === 0 || !primary) continue
    const [a, b, c, d] = edgesOf(primary)
    if (!a || !b || !c || !d) continue
    const space = Math.abs(a.y - d.y) * 2
    const stem = beam.querySelector('g.stem path')
    const head = glyphBox(beam.querySelector('g.notehead use'))
    if (!stem || !head) continue
    const down = head.top > Math.max(a.y, d.y)
    for (const rest of rests) {
      const box = glyphBox(rest.querySelector('use'))
      if (!box) continue
      const x = (box.left + box.right) / 2
      const edges = [along(a, b, x), along(d, c, x)]
      const from = down ? Math.max(...edges) : Math.min(...edges)
      const reach = down ? box.top - space / 2 : box.bottom + space / 2
      const to = down ? Math.max(reach, from + space / 2) : Math.min(reach, from - space / 2)
      const group = svgElement(svg.ownerDocument, 'g', { class: 'stem stemlet' })
      const path = svgElement(svg.ownerDocument, 'path')
      for (const { name, value } of stem.attributes) path.setAttribute(name, value)
      path.setAttribute('d', `M${x} ${from} L${x} ${to}`)
      group.append(path)
      rest.append(group)
    }
  }
}

export function endBeamAt(beam: Element, end: number) {
  for (const polygon of beam.querySelectorAll('polygon')) {
    const edges = edgesOf(polygon)
    const [a, b, c, d] = edges
    if (!a || !b || !c || !d) continue
    if (Math.min(...edges.map(({ x }) => x)) >= end) {
      polygon.remove()
      continue
    }
    const to = Math.min(b.x, end)
    polygon.setAttribute(
      'points',
      [a, { x: to, y: along(a, b, to) }, { x: to, y: along(d, c, to) }, d]
        .map(({ x, y }) => `${x},${y}`)
        .join(' '),
    )
  }
}

const LIFT = /\blift-(-?[\d.]+)_(-?[\d.]+)/

export function liftBeams(svg: SVGSVGElement) {
  for (const beam of svg.querySelectorAll('g.beam[class*="lift-"]')) {
    const lift = LIFT.exec(beam.getAttribute('class') ?? '')
    const polygons = [...beam.children].filter(
      (child): child is SVGPolygonElement => child.tagName.toLowerCase() === 'polygon',
    )
    const [a, b, , d] = polygons[0] ? edgesOf(polygons[0]) : []
    if (!lift || !a || !b || !d) continue
    const half = Math.abs(a.y - d.y)
    const xs = polygons.flatMap((polygon) => edgesOf(polygon).map((edge) => edge.x))
    const left = Math.min(...xs)
    const width = Math.max(...xs) - left || 1
    const head = Number(lift[1])
    const tail = Number(lift[2])
    const shift = (x: number) => -(head + ((tail - head) * (x - left)) / width) * half
    for (const path of beam.querySelectorAll('g.stem path')) {
      const [x = 0, from = 0, , to = 0] = numbers(path.getAttribute('d'))
      const beamY = along(a, b, x)
      const moved = Math.abs(from - beamY) < Math.abs(to - beamY)
      path.setAttribute(
        'd',
        moved ? `M${x} ${from + shift(x)} L${x} ${to}` : `M${x} ${from} L${x} ${to + shift(x)}`,
      )
    }
    for (const polygon of polygons)
      polygon.setAttribute(
        'points',
        edgesOf(polygon)
          .map(({ x, y }) => `${x},${y + shift(x)}`)
          .join(' '),
      )
  }
}

const headHeight = (svg: Element, id: string | undefined): number | undefined =>
  numbers(svg.querySelector(`[id="${id}"] .notehead use`)?.getAttribute('transform') ?? null)[1]

const CROSSES_STAVES = /\bfrom-(\S+) to-(\S+)/

export function liftTies(pages: readonly SVGSVGElement[]) {
  const ties = pages.flatMap((svg) => [
    ...svg.querySelectorAll('g.tie[class*="lift-"], g.tie[class*="from-"]'),
  ])
  for (const tie of ties) {
    const halves = ties.filter((each) => lineIdOf(each) === lineIdOf(tie))
    const broken = halves.length > 1
    const classes = tie.getAttribute('class') ?? ''
    const lift = LIFT.exec(classes)
    const [, from, to] = CROSSES_STAVES.exec(classes) ?? []
    const svg = tie.closest('svg.definition-scale') ?? tie
    const fall = broken ? 0 : (headHeight(svg, from) ?? 0) - (headHeight(svg, to) ?? 0)
    const path = tie.querySelector('path')
    const curve = numbers(path?.getAttribute('d') ?? null)
    if ((!lift && !to) || !path || curve.length < 14) continue
    const half = spaceOf(tie) / 2
    if (half <= 0) continue
    const [left = 0, , , , , , right = 0] = curve
    const start = Number(lift?.[1] ?? 0)
    const end = lift ? Number(lift[2]) : fall / half
    const middle = (start + end) / 2
    const head = broken && tie !== halves[0] ? middle : start
    const tail = broken && tie === halves[0] ? middle : end
    const shift = (x: number) => -(head + ((tail - head) * (x - left)) / (right - left || 1)) * half
    const points: number[] = []
    for (let at = 0; at + 1 < curve.length; at += 2) {
      const x = curve[at] ?? 0
      points.push(x, (curve[at + 1] ?? 0) + shift(x))
    }
    const pair = (at: number) => `${points[at]},${points[at + 1]}`
    path.setAttribute(
      'd',
      `M${pair(0)} C${pair(2)} ${pair(4)} ${pair(6)} C${pair(8)} ${pair(10)} ${pair(12)}`,
    )
  }
}

export function featherBeams(svg: SVGSVGElement) {
  for (const beam of svg.querySelectorAll('g.beam.feather-acc, g.beam.feather-rit')) {
    const accel = beam.classList.contains('feather-acc')
    const polygons = [...beam.children].filter(
      (child): child is SVGPolygonElement => child.tagName.toLowerCase() === 'polygon',
    )
    const [primary, ...secondary] = polygons
    if (!primary) continue
    const [a, b, c, d] = edgesOf(primary)
    if (!a || !b || !c || !d) continue
    const thickness = a.y - d.y
    const [, head] = numbers(
      beam.querySelector('g.notehead use')?.getAttribute('transform') ?? null,
    )
    const towardHeads = Math.sign(head === undefined ? -1 : head - a.y) || -1
    const gap = Math.abs(thickness) * 1.5 * towardHeads
    const levels = Math.max(
      FEATHER_LEVELS - 1,
      new Set(secondary.map((polygon) => Math.round(((edgesOf(polygon)[0]?.y ?? 0) - a.y) / gap)))
        .size,
    )
    for (const polygon of secondary) polygon.remove()
    for (let level = 1; level <= levels; level++) {
      const left = accel ? 0 : level * gap
      const right = accel ? level * gap : 0
      const fan = primary.cloneNode()
      if (!(fan instanceof Element)) continue
      fan.setAttribute(
        'points',
        `${a.x},${a.y + left} ${b.x},${b.y + right} ${c.x},${c.y + right} ${d.x},${d.y + left}`,
      )
      beam.insertBefore(fan, primary.nextSibling)
    }
  }
}
