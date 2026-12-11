import { JAZZ_MARKS, type JazzMark } from '@/shared/lib/music'
import { layerNumber, markId, noteId, type Score } from '@/shared/lib/notation'
import { numbers } from './svg-glyphs'

const SVG = 'http://www.w3.org/2000/svg'
const SPACE = 180
const HEAD = 212
const REACH = 1.6 * SPACE
const RISE = 1.2 * SPACE
const NEAR = 0.2 * SPACE
const STROKE = 0.16 * SPACE

function curve(mark: JazzMark, x: number, y: number): string {
  const right = x + HEAD
  switch (mark) {
    case 'scoop':
      return `M${x - REACH} ${y + RISE} Q${x - NEAR * 3} ${y + RISE} ${x - NEAR} ${y + NEAR}`
    case 'plop':
      return `M${x - REACH} ${y - RISE} Q${x - NEAR * 3} ${y - RISE} ${x - NEAR} ${y - NEAR}`
    case 'doit':
      return `M${right + NEAR} ${y - NEAR} Q${right + REACH * 0.7} ${y - NEAR} ${right + REACH} ${y - RISE}`
    case 'fall':
      return `M${right + NEAR} ${y + NEAR} Q${right + REACH * 0.7} ${y + NEAR} ${right + REACH} ${y + RISE}`
  }
}

export function drawJazzMarks(svg: SVGSVGElement, score: Score) {
  const made = (tag: string, attributes: Record<string, string | number>) => {
    const element = svg.ownerDocument.createElementNS(SVG, tag)
    for (const [name, value] of Object.entries(attributes))
      element.setAttribute(name, String(value))
    return element
  }
  for (const measure of score.measures)
    for (const staff of score.staves)
      for (const [v, voice] of (measure.staves[staff] ?? []).entries())
        for (const event of voice.events) {
          if (event.kind !== 'notes') continue
          const layer = layerNumber(voice, v)
          for (const mark of JAZZ_MARKS) {
            if (!event.marks?.articulations?.includes(mark)) continue
            const heads = event.notes.flatMap((_, i) => {
              const head = svg.querySelector(
                `#${noteId(staff, event.tick, layer, i)} .notehead use`,
              )
              const [x, y] = numbers(head?.getAttribute('transform') ?? null)
              return head && x !== undefined && y !== undefined ? [{ head, x, y }] : []
            })
            const first = heads[0]?.head.closest('g.note')
            if (!first) continue
            const group = made('g', { id: markId(staff, event.tick, layer, mark), class: 'jazz' })
            for (const { x, y } of heads)
              group.append(
                made('path', {
                  d: curve(mark, x, y),
                  fill: 'none',
                  stroke: 'currentColor',
                  'stroke-width': STROKE,
                  'stroke-linecap': 'round',
                }),
              )
            first.after(group)
          }
        }
}
