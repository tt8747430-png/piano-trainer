import { JAZZ_MARKS, offsetOfPart, type JazzMark } from '@/shared/lib/music'
import { layerNumber, markId, noteId, type Score } from '@/shared/lib/notation'
import { numbers, staffSpace } from './svg-glyphs'

const SVG = 'http://www.w3.org/2000/svg'
const HEAD = 1.18
const REACH = 1.6
const RISE = 1.2
const NEAR = 0.2
const STROKE = 0.16

function curve(mark: JazzMark, x: number, y: number, space: number): string {
  const right = x + HEAD * space
  const reach = REACH * space
  const rise = RISE * space
  const near = NEAR * space
  switch (mark) {
    case 'scoop':
      return `M${x - reach} ${y + rise} Q${x - near * 3} ${y + rise} ${x - near} ${y + near}`
    case 'plop':
      return `M${x - reach} ${y - rise} Q${x - near * 3} ${y - rise} ${x - near} ${y - near}`
    case 'doit':
      return `M${right + near} ${y - near} Q${right + reach * 0.7} ${y - near} ${right + reach} ${y - rise}`
    case 'fall':
      return `M${right + near} ${y + near} Q${right + reach * 0.7} ${y + near} ${right + reach} ${y + rise}`
  }
}

export function drawJazzMarks(svg: SVGSVGElement, score: Score) {
  const space = staffSpace(svg)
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
            const { x: along, y: up } = offsetOfPart(event.marks.offset, mark)
            const group = made('g', {
              id: markId(staff, event.tick, layer, mark),
              class: 'jazz',
              transform: `translate(${(along * space) / 2}, ${(-up * space) / 2})`,
            })
            for (const { x, y } of heads)
              group.append(
                made('path', {
                  d: curve(mark, x, y, space),
                  fill: 'none',
                  stroke: 'currentColor',
                  'stroke-width': STROKE * space,
                  'stroke-linecap': 'round',
                }),
              )
            first.after(group)
          }
        }
}
