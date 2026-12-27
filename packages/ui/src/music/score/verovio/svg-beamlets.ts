import { layerNumber, noteId, type Score } from '@piano/music/notation'
import { elementsIn } from '../../../lib/elements'

type Side = 'left' | 'right'

function turned(score: Score): Map<string, Side> {
  const found = new Map<string, Side>()
  for (const measure of score.measures)
    for (const staff of score.staves)
      for (const [v, voice] of (measure.staves[staff] ?? []).entries())
        for (const event of voice.events) {
          if (event.kind !== 'notes') continue
          const side = event.marks?.beamletLeft
            ? 'left'
            : event.marks?.beamletRight
              ? 'right'
              : undefined
          if (side) found.set(noteId(staff, event.tick, layerNumber(voice, v), 0), side)
        }
  return found
}

const stemX = (note: Element): number | null => {
  const d = note.querySelector(':scope > g.stem path')?.getAttribute('d')
  const x = d?.match(/^M\s*(-?\d+(?:\.\d+)?)/)?.[1]
  return x === undefined ? null : Number(x)
}

const pointsOf = (polygon: SVGPolygonElement): (readonly [number, number])[] =>
  (polygon.getAttribute('points') ?? '')
    .trim()
    .split(/\s+/)
    .map((pair) => {
      const [x = 0, y = 0] = pair.split(',').map(Number)
      return [x, y] as const
    })

export function turnBeamlets(svg: SVGSVGElement, score: Score) {
  const sides = turned(score)
  if (sides.size === 0) return
  for (const [id, side] of sides) {
    const note = svg.querySelector(`g.note[id="${id}"]`)
    const holder = note?.closest('g.chord') ?? note
    const beam = holder?.closest('g.beam')
    const stem = holder ? stemX(holder) : null
    if (!beam || stem === null) continue
    const stems = [...beam.querySelectorAll(':scope > g.note, :scope > g.chord')].flatMap(
      (each) => {
        const x = stemX(each)
        return x === null ? [] : [x]
      },
    )
    for (const polygon of elementsIn(beam, ':scope > polygon', SVGPolygonElement)) {
      const points = pointsOf(polygon)
      const xs = points.map(([x]) => x)
      const from = Math.min(...xs)
      const to = Math.max(...xs)
      const ys = (x: number) => points.filter(([px]) => px === x).map(([, y]) => y)
      const near = (Math.max(...ys(from)) - Math.min(...ys(from))) / 4
      const isStem = (x: number) => stems.some((s) => Math.abs(s - x) < near)
      const atLeft = Math.abs(from - stem) < near
      const atRight = Math.abs(to - stem) < near
      const pointsLeft = atRight && !isStem(from)
      const pointsRight = atLeft && !isStem(to)
      if (!(side === 'left' ? pointsRight : pointsLeft)) continue
      const length = to - from
      const slope = ((ys(to)[0] ?? 0) - (ys(from)[0] ?? 0)) / (length || 1)
      const shift = side === 'right' ? length : -length
      polygon.setAttribute(
        'points',
        points.map(([x, y]) => `${x + shift},${y + slope * shift}`).join(' '),
      )
    }
  }
}
