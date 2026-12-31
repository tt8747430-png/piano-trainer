import { SVG } from './svg-namespace'
import { JAZZ_LOOKS, JAZZ_MARKS, offsetOfPart, type JazzLook } from '@piano/music'
import { layerNumber, markId, noteId, type Score } from '@piano/music/notation'
import { numbers, staffSpace } from './svg-glyphs'
import { wave, type Stroke } from './svg-lines'

const HEAD = 1.18
const REACH = { short: 0.9, medium: 1.6, long: 3.4 } as const
const RISE = { short: 0.9, medium: 1.2, long: 1.2 } as const
const LINE_RISE = 1.6
const NEAR = 0.2
const CLEAR = 0.3
const STROKE = 0.14
const WAVE = 0.07

const isBefore = ({ move }: JazzLook) => move === 'scoop' || move === 'plop'
const isUpward = ({ move }: JazzLook) => move === 'plop' || move === 'doit'

function jazzLine(
  look: JazzLook,
  { x, y, next }: { readonly x: number; readonly y: number; readonly next: number },
  space: number,
): string {
  const { line, length } = look
  const side = isBefore(look) ? -1 : 1
  const up = isUpward(look) ? -1 : 1
  const start = (isBefore(look) ? x : x + HEAD * space) + side * NEAR * space
  const free = isBefore(look) ? Infinity : next - start - CLEAR * space
  const reach = Math.min(REACH[length] * space, Math.max(REACH.short * space, free))
  const end = start + side * reach
  if (line === 'curved') {
    const bend = length === 'long' ? end - side * space : start + (side * reach) / 2
    const far = y + up * RISE[length] * space
    return isBefore(look)
      ? `M${end} ${far} Q${bend} ${far} ${start} ${y + up * NEAR * space}`
      : `M${start} ${y + up * NEAR * space} L${length === 'long' ? bend : start} ${y + up * NEAR * space} Q${end - side * NEAR * space} ${y + up * NEAR * space} ${end} ${far}`
  }
  const stroke: Stroke = {
    from: [start, y + up * NEAR * space],
    to: [end, y + up * LINE_RISE * space],
  }
  return line === 'wavy'
    ? wave(stroke, WAVE * space)
    : `M${stroke.from.join(' ')} L${stroke.to.join(' ')}`
}

const headsRightOf = (head: Element, x: number): number => {
  const others = head.closest('g.staff')?.querySelectorAll('.notehead use, .accid use') ?? []
  const right = [...others].flatMap((use) => {
    const [at] = numbers(use.getAttribute('transform'))
    return at !== undefined && at > x + 1 ? [at] : []
  })
  return Math.min(...right)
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
            const next = headsRightOf(first, Math.max(...heads.map(({ x }) => x + HEAD * space)))
            for (const { x, y } of heads)
              group.append(
                made('path', {
                  d: jazzLine(JAZZ_LOOKS[mark], { x, y, next }, space),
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
