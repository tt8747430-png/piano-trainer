import { SVG } from './svg-namespace'
import { offsetOfPart, UPRIGHT_LOOKS, type Offset, type UprightLine } from '@piano/music'
import {
  bracePath,
  layerNumber,
  markId,
  noteId,
  type Score,
  type StaffId,
} from '@piano/music/notation'
import { numbers, staffSpace } from './svg-glyphs'

const HEAD = 1.18
const CLEAR = 0.45
const OVER = 0.6
const HOOK = 0.6
const BRACE = 0.8
const ARROW = { long: 0.9, wide: 0.7 } as const
const STROKE = 0.13
const DASH = '0.5 0.35'

interface Upright {
  readonly line: UprightLine
  readonly staff: StaffId
  readonly after: Element
  readonly id: string
  readonly offset: Offset
  readonly left: number
  readonly right: number
  readonly top: number
  readonly bottom: number
}

const placeOf = (use: Element | null): readonly [number, number] | null => {
  const [x, y] = numbers(use?.getAttribute('transform') ?? null)
  return x === undefined || y === undefined ? null : [x, y]
}

function roomLeft(svg: SVGSVGElement, id: string): number | null {
  const room = svg.querySelector(`#${id}`)
  if (!room) return null
  const edges = [...room.querySelectorAll('rect')].map((rect) => Number(rect.getAttribute('x')))
  room.remove()
  return edges.length > 0 ? Math.min(...edges) : null
}

function uprightsIn(
  svg: SVGSVGElement,
  score: Score,
  measure: Score['measures'][number],
  space: number,
): Upright[] {
  return score.staves.flatMap((staff) =>
    (measure.staves[staff] ?? []).flatMap((voice, v) =>
      voice.events.flatMap((event): Upright[] => {
        const line = event.kind === 'notes' ? event.marks?.upright : undefined
        if (event.kind !== 'notes' || !line) return []
        const layer = layerNumber(voice, v)
        const notes = event.notes.flatMap((_, i) => {
          const note = svg.querySelector(`#${noteId(staff, event.tick, layer, i)}`)
          return note ? [note] : []
        })
        const heads = notes.flatMap((note) => placeOf(note.querySelector('.notehead use')) ?? [])
        const xs = heads.filter((_, at) => at % 2 === 0)
        const ys = heads.filter((_, at) => at % 2 === 1)
        const accidentals = notes.flatMap(
          (note) => placeOf(note.querySelector('.accid use'))?.[0] ?? [],
        )
        const [after] = notes
        if (!after || ys.length === 0) return []
        const room = roomLeft(svg, markId(staff, event.tick, layer, 'upright-room'))
        return [
          {
            line,
            staff,
            after,
            id: markId(staff, event.tick, layer, 'upright'),
            offset: offsetOfPart(event.marks?.offset, 'upright'),
            left: Math.min(...xs, ...accidentals, ...(room === null ? [] : [room + CLEAR * space])),
            right: Math.max(...xs) + HEAD * space,
            top: Math.min(...ys),
            bottom: Math.max(...ys),
          },
        ]
      }),
    ),
  )
}

const tickOf = ({ id }: Upright) => id.split('-').at(-3)

function joined(uprights: readonly Upright[], staves: readonly StaffId[]): Upright[] {
  const out: Upright[] = []
  for (const each of uprights) {
    const at = out.findIndex(
      (other) =>
        other.line === each.line &&
        tickOf(other) === tickOf(each) &&
        staves.indexOf(each.staff) - staves.indexOf(other.staff) <= 1,
    )
    const above = out[at]
    if (!above) {
      out.push(each)
      continue
    }
    out[at] = {
      ...above,
      staff: each.staff,
      left: Math.min(above.left, each.left),
      right: Math.max(above.right, each.right),
      top: Math.min(above.top, each.top),
      bottom: Math.max(above.bottom, each.bottom),
    }
  }
  return out
}

export function drawUprightLines(svg: SVGSVGElement, score: Score) {
  const space = staffSpace(svg)
  for (const measure of score.measures)
    for (const each of joined(uprightsIn(svg, score, measure, space), score.staves)) {
      const { side, stroke, ends } = UPRIGHT_LOOKS[each.line]
      const inward = side === 'left' ? 1 : -1
      const near = side === 'left' ? each.left - CLEAR * space : each.right + CLEAR * space
      const [top, bottom] = [each.top - OVER * space, each.bottom + OVER * space]
      const group = svg.ownerDocument.createElementNS(SVG, 'g')
      group.id = each.id
      group.setAttribute('class', 'upright')
      group.setAttribute(
        'transform',
        `translate(${(each.offset.x * space) / 2}, ${(-each.offset.y * space) / 2})`,
      )
      const draw = (d: string, filled: boolean) => {
        const path = svg.ownerDocument.createElementNS(SVG, 'path')
        path.setAttribute('d', d)
        path.setAttribute('fill', filled ? 'currentColor' : 'none')
        if (!filled) {
          path.setAttribute('stroke', 'currentColor')
          path.setAttribute('stroke-width', String(STROKE * space))
          if (stroke === 'dashed')
            path.setAttribute(
              'stroke-dasharray',
              numbers(DASH)
                .map((length) => length * space)
                .join(' '),
            )
        }
        group.append(path)
      }
      if (stroke === 'brace')
        draw(
          bracePath({ x: near, width: inward * BRACE * space }, { top, height: bottom - top }),
          true,
        )
      else {
        const x = ends === 'top' || ends === 'both' ? near - inward * HOOK * space : near
        const hook = (y: number) => `M${x + inward * HOOK * space} ${y} L${x} ${y}`
        const neck = ends === 'arrow' ? top + ARROW.long * space : top
        draw(
          `${ends === 'top' || ends === 'both' ? hook(top) : `M${x} ${neck}`} L${x} ${bottom}`,
          false,
        )
        if (ends === 'both') draw(hook(bottom), false)
        if (ends === 'arrow') {
          const half = (ARROW.wide * space) / 2
          draw(`M${x} ${top} L${x + half} ${neck} L${x - half} ${neck} Z`, true)
        }
      }
      each.after.after(group)
    }
}
