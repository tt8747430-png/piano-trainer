import type { NoteVoice, Midi, Tick } from '@piano/music'
import type { StaffId } from '@piano/music/notation'
import { leftAt, xAtTick, type Extent, type ScoreLayout } from './layout'

export const MARK = { reach: 0.5, pad: 0.3, lead: 0.5, inset: 0.4 } as const

const GRAB = 0.35

export const MARK_CLASS = {
  chosen: 'rounded-control bg-chosen-edge/15',
  caret: 'w-0.5 rounded-full bg-chosen-edge',
  stop: 'border-s-2 border-dashed border-foreground',
  loop: 'rounded-inner bg-loop/20',
  changed: 'rounded-inner bg-loop/20',
  weak: 'rounded-inner bg-destructive/15',
} as const

export interface MarkBox {
  readonly left: number
  readonly width?: number
  readonly top: number
  readonly height: number
}

export interface ScoreMark {
  readonly kind: keyof typeof MARK_CLASS
  readonly box: MarkBox
}

export interface BandBox extends MarkBox {
  readonly width: number
}

export interface Span {
  readonly top: number
  readonly bottom: number
}

export function spaceOf(layout: Pick<ScoreLayout, 'staves'>): number {
  const [staff] = Object.values(layout.staves)
  return staff ? (staff.bottom - staff.top) / 4 : 10
}

const over = ({ top, bottom }: Span, space: number) => ({
  top: top - MARK.reach * space,
  height: bottom - top + 2 * MARK.reach * space,
})

export interface HeldNote {
  readonly midi: Midi
  readonly from: Tick
  readonly to: Tick
}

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
  readonly voice?: NoteVoice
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
    const { staff, tick, voice, index } = grace
    return { staff, tick, voice, index, grace: true }
  }
  if (note) {
    const { staff, tick, voice, index, midi } = note
    return { staff, tick, voice, index, ...(midi === undefined ? {} : { midi }) }
  }
  const column = (layout.columns ?? []).find(
    (each) =>
      holds(each, x, y, grab) &&
      heads.some(
        (head) => head.staff === each.staff && head.tick === each.tick && head.voice === each.voice,
      ),
  )
  return column ? { staff: column.staff, tick: column.tick, voice: column.voice } : null
}
