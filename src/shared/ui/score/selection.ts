import type { Midi, Tick } from '@/shared/lib/music'
import type { StaffId } from '@/shared/lib/notation'
import { leftAt, xAtTick, type Extent, type ScoreLayout } from './layout'

export const MARK = { reach: 0.5, pad: 0.3, lead: 0.5, inset: 0.4 } as const

const GRAB = 0.35

export const MARK_CLASS = {
  band: 'rounded-control bg-ring/15',
  line: 'w-0.5 rounded-pill bg-ring',
  playhead: 'w-0.5 rounded-pill bg-key-down',
  loop: 'rounded-mark bg-primary/38',
} as const

export type MarkKind = keyof typeof MARK_CLASS

export interface MarkBox {
  readonly left: number
  readonly width?: number
  readonly top: number
  readonly height: number
}

export interface BandBox extends MarkBox {
  readonly width: number
}

export interface Span {
  readonly top: number
  readonly bottom: number
}

export const spanOf = (staves: readonly Span[]): Span => ({
  top: Math.min(...staves.map((staff) => staff.top)),
  bottom: Math.max(...staves.map((staff) => staff.bottom)),
})

export function spaceOf(layout: Pick<ScoreLayout, 'staves'>): number {
  const [staff] = Object.values(layout.staves)
  return staff ? (staff.bottom - staff.top) / 4 : 10
}

const over = ({ top, bottom }: Span, space: number) => ({
  top: top - MARK.reach * space,
  height: bottom - top + 2 * MARK.reach * space,
})

export interface Chosen {
  readonly staves?: readonly StaffId[] | undefined
  readonly from: Tick
  readonly to: Tick
  readonly midi?: Midi | undefined
}

type Laid = Pick<ScoreLayout, 'measures' | 'onsets' | 'staves' | 'heads' | 'rests' | 'signs'>

export function beatsBand(layout: Laid, from: Tick, to: Tick, span: Span): BandBox | null {
  const space = spaceOf(layout)
  const first = layout.measures[0]
  const last = layout.measures.at(-1)
  if (!first || !last) return null
  const start = Math.max(from, first.startTick)
  const end = Math.min(to, last.startTick + last.ticks)
  if (start >= end) return null
  const opens = layout.measures.findIndex((m) => m.startTick === start)
  const left =
    opens > 0
      ? loopEnds(layout, opens, opens).start + MARK.inset * space
      : opens === 0
        ? loopEnds(layout, 0, 0).start
        : xAtTick(layout, start) - MARK.lead * space
  const closes = layout.measures.find((m) => m.startTick + m.ticks === end)
  const right = closes
    ? closes.x + closes.width - MARK.inset * space
    : xAtTick(layout, end) - MARK.lead * space
  return { left, width: Math.max(MARK.pad * space, right - left), ...over(span, space) }
}

export function loopEnds(
  layout: Laid,
  first: number,
  last: number,
): { start: number; end: number } {
  const from = layout.measures[first]
  const to = layout.measures[last]
  if (!from || !to) return { start: 0, end: 0 }
  const end = to.x + to.width
  if (first > 0) return { start: from.x, end }
  const notes = leftAt(layout, from.startTick)
  const head = (layout.signs ?? []).filter((sign) => sign.measure === 0)
  return {
    start:
      head.length > 0
        ? (Math.max(...head.map((sign) => sign.right)) + notes) / 2
        : notes - MARK.lead * spaceOf(layout),
    end,
  }
}

export function barsBand(layout: Laid, first: number, last: number, span: Span): BandBox {
  const space = spaceOf(layout)
  if (!layout.measures[first] || !layout.measures[last])
    return { left: 0, width: 0, ...over(span, space) }
  const { start, end } = loopEnds(layout, first, last)
  const left = first > 0 ? start + MARK.inset * space : start
  return { left, width: end - MARK.inset * space - left, ...over(span, space) }
}

export function caretLine(
  layout: Laid,
  tick: Tick,
  staves: readonly StaffId[],
  span: Span,
): MarkBox {
  const space = spaceOf(layout)
  return { left: leftAt(layout, tick, staves) - MARK.lead * space, ...over(span, space) }
}

export interface Picked {
  readonly staff: StaffId
  readonly tick: Tick
  readonly index?: number
  readonly midi?: Midi
  readonly grace?: true
}

const holds = (box: Extent, x: number, y: number, room: number) =>
  x >= box.left - room && x <= box.right + room && y >= box.top - room && y <= box.bottom + room

const centre = (box: Extent, x: number, y: number) =>
  Math.hypot((box.left + box.right) / 2 - x, (box.top + box.bottom) / 2 - y)

export function pickAt(
  layout: Pick<ScoreLayout, 'heads' | 'graces' | 'columns' | 'staves'>,
  x: number,
  y: number,
): Picked | null {
  const grab = GRAB * spaceOf(layout)
  const heads = layout.heads ?? []
  const near = <T extends Extent>(each: readonly T[]) =>
    each
      .filter((head) => holds(head, x, y, grab))
      .sort((a, b) => centre(a, x, y) - centre(b, x, y))[0]
  const grace = near(layout.graces ?? [])
  const note = near(heads)
  if (grace && (!note || centre(grace, x, y) < centre(note, x, y))) {
    const { staff, tick, index } = grace
    return { staff, tick, index, grace: true }
  }
  const under = heads
    .filter((head) => holds(head, x, y, grab))
    .sort((a, b) => centre(a, x, y) - centre(b, x, y))[0]
  if (under) {
    const { staff, tick, index, midi } = under
    return midi === undefined ? { staff, tick, index } : { staff, tick, index, midi }
  }
  const column = (layout.columns ?? []).find(
    (each) =>
      holds(each, x, y, grab) &&
      heads.some((head) => head.staff === each.staff && head.tick === each.tick),
  )
  return column ? { staff: column.staff, tick: column.tick } : null
}
