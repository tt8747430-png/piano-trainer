import type { CurveSide, Midi, NoteVoice, Tick } from '@piano/music'
import type { BarMarkKind, SingleStaff, StaffId } from '@piano/music/notation'

export interface ScoreLayout {
  readonly width: number
  readonly height: number
  readonly staffTop: number
  readonly staffBottom: number
  readonly measures: readonly {
    readonly startTick: Tick
    readonly ticks: Tick
    readonly x: number
    readonly width: number
    readonly notes: number
  }[]
  readonly staves: Partial<Record<StaffId, { readonly top: number; readonly bottom: number }>>
  readonly onsets: readonly { readonly tick: Tick; readonly x: number }[]
  readonly heads?: readonly Head[]
  readonly graces?: readonly Head[]
  readonly columns?: readonly Column[]
  readonly rests?: readonly Rest[]
  readonly hiddenRests?: readonly HiddenRest[]
  readonly signs?: readonly Sign[]
  readonly labels?: readonly StaffLabel[]
  readonly syllables?: readonly Lyric[]
  readonly marks?: readonly Marked[]
  readonly barMarks?: readonly BarMarked[]
  readonly tuplets?: readonly Tupleted[]
}

export interface Tupleted extends Extent {
  readonly staff: StaffId
  readonly voice: NoteVoice
  readonly from: Tick
  readonly last: Tick
  readonly num: number
}

export interface Extent {
  readonly left: number
  readonly right: number
  readonly top: number
  readonly bottom: number
}

export interface Head extends Extent {
  readonly id: string
  readonly staff: StaffId
  readonly tick: Tick
  readonly index: number
  readonly voice: NoteVoice
  readonly midi?: Midi
  readonly accid?: Extent
}

export interface Rest extends Extent {
  readonly staff: StaffId
  readonly tick: Tick
  readonly voice: NoteVoice
  readonly centred?: true
}

export type HiddenRest = Pick<Rest, 'staff' | 'tick' | 'voice'>

export interface Column extends Extent {
  readonly staff: StaffId
  readonly tick: Tick
  readonly voice: NoteVoice
  readonly tip?: {
    readonly x: number
    readonly y: number
    readonly up: boolean
    readonly beams: boolean
    readonly beamed: boolean
    readonly beam?: string
  }
}

export type SignKind = 'clef' | 'key' | 'time'

export interface Sign extends Extent {
  readonly kind: SignKind
  readonly staff: StaffId
  readonly measure: number
}

export interface Lyric extends Extent {
  readonly staff: StaffId
  readonly tick: Tick
  readonly verse: number
}

export interface Point {
  readonly x: number
  readonly y: number
}

export type Arc = readonly [Point, Point, Point, Point]

const arcAt = ([a, b, c, d]: Arc, t: number, axis: 'x' | 'y'): number => {
  const u = 1 - t
  return (
    u * u * u * a[axis] + 3 * u * u * t * b[axis] + 3 * u * t * t * c[axis] + t * t * t * d[axis]
  )
}

export function arcPoint(arc: Arc, across: number): Point {
  const x = arc[0].x + (arc[3].x - arc[0].x) * across
  let low = 0
  let high = 1
  for (let step = 0; step < 24; step += 1) {
    const t = (low + high) / 2
    if (arcAt(arc, t, 'x') < x) low = t
    else high = t
  }
  return { x, y: arcAt(arc, low, 'y') }
}

export interface Marked extends Extent {
  readonly id: string
  readonly staff: StaffId
  readonly tick: Tick
  readonly voice?: NoteVoice
  readonly kind: string
  readonly to?: Tick
  readonly ends?: { readonly start: number; readonly end: number }
  readonly arc?: Arc
  readonly curve?: CurveSide
}

export interface BarMarked extends Extent {
  readonly measure: number
  readonly kind: BarMarkKind
  readonly nth?: number
}

export interface StaffLabel extends Extent {
  readonly staves: SingleStaff | 'piano'
}

function xAmong(points: readonly { tick: Tick; x: number }[], tick: Tick): number {
  const next = points.findIndex((point) => point.tick >= tick)
  const after = points[next]
  const before = points[next - 1]
  if (!after) return points.at(-1)?.x ?? 0
  if (!before || after.tick === tick) return after.x
  return before.x + ((after.x - before.x) * (tick - before.tick)) / (after.tick - before.tick)
}

export function xAlong(
  layout: Pick<ScoreLayout, 'measures' | 'onsets'>,
  tick: Tick,
  {
    onsetAt = ({ x }) => x,
    lead = 0,
  }: {
    readonly onsetAt?: (onset: { readonly tick: Tick; readonly x: number }) => number
    readonly lead?: number
  } = {},
): number {
  const measure =
    layout.measures.find((m) => tick < m.startTick + m.ticks) ?? layout.measures.at(-1)
  if (!measure) return 0
  const end = measure.startTick + measure.ticks
  const onsets = layout.onsets
    .filter((onset) => onset.tick >= measure.startTick && onset.tick < end)
    .map((onset) => ({ tick: onset.tick, x: onsetAt(onset) - lead }))
  const opening = onsets.some((onset) => onset.tick === measure.startTick)
    ? []
    : [{ tick: measure.startTick, x: Math.max(measure.x, measure.notes - lead) }]
  return xAmong([...opening, ...onsets, { tick: end, x: measure.x + measure.width }], tick)
}

export const xAtTick = (layout: Pick<ScoreLayout, 'measures' | 'onsets'>, tick: Tick): number =>
  xAlong(layout, tick)

type DrawnNotes = Pick<ScoreLayout, 'heads' | 'rests'>

const standing = ({ heads = [], rests = [] }: DrawnNotes) => [
  ...heads,
  ...rests.filter(({ centred }) => !centred),
]

const leftEdges = new WeakMap<DrawnNotes, ReadonlyMap<Tick, number>>()

function leftEdgesOf(layout: DrawnNotes): ReadonlyMap<Tick, number> {
  const known = leftEdges.get(layout)
  if (known) return known
  const edges = new Map<Tick, number>()
  for (const { tick, left } of standing(layout))
    edges.set(tick, Math.min(left, edges.get(tick) ?? Infinity))
  leftEdges.set(layout, edges)
  return edges
}

export function leftAt(
  layout: Pick<ScoreLayout, 'measures' | 'onsets' | 'heads' | 'rests'>,
  tick: Tick,
  staves?: readonly StaffId[],
): number {
  if (!staves) return leftEdgesOf(layout).get(tick) ?? xAtTick(layout, tick)
  const here = (drawn: { readonly staff: StaffId; readonly tick: Tick }) =>
    drawn.tick === tick && staves.includes(drawn.staff)
  const edges = standing(layout)
    .filter(here)
    .map((drawn) => drawn.left)
  return edges.length > 0 ? Math.min(...edges) : xAtTick(layout, tick)
}

export function staffGapMiddle(layout: Pick<ScoreLayout, 'staves'>): number | null {
  const bands = Object.values(layout.staves)
    .flatMap((band) => (band ? [band] : []))
    .sort((a, b) => a.top - b.top)
  const [upper, lower] = bands
  return upper && lower ? (upper.bottom + lower.top) / 2 : null
}
