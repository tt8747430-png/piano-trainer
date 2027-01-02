import * as v from 'valibot'
import {
  HAIRPIN_FORMS,
  NOTE_LINE_LOOKS,
  spanAt,
  spanReaches,
  type Span,
  type Tick,
} from '@piano/music'
import { list, noteVoice, otherVoice } from '@/shared/lib/schema'
import { beatsText, readBeats, ticksIn } from './beats'
import { ContentError, type ContentPosition } from './content-error'
import { partOffsetsSchema } from './offset-schema'

interface BarBeat {
  readonly bar: number
  readonly beat: string
}

export type SavedSpan = Span<BarBeat>

export interface HandSpans {
  readonly rh?: readonly SavedSpan[]
  readonly lh?: readonly SavedSpan[]
}

export interface SpanBar {
  readonly start: Tick
  readonly ticks: Tick
}

function barBeatOf(tick: Tick, bars: readonly SpanBar[]): BarBeat {
  const at = Math.max(
    0,
    bars.findLastIndex((bar) => bar.start <= tick && (bar.ticks > 0 || bar.start === tick)),
  )
  const bar = bars[at]
  const into = bar ? Math.min(tick - bar.start, bar.ticks) : tick
  return { bar: at + 1, beat: beatsText(Math.max(0, into)) }
}

function tickOfBarBeat({ bar, beat }: BarBeat, bars: readonly SpanBar[]): Tick | null {
  const placed = bars[bar - 1]
  if (!placed || !Number.isInteger(bar)) return null
  const beats = beat.trim() === '0' ? 0 : readBeats(beat, Infinity)
  const into = beats === null ? null : ticksIn(beats)
  return into === null || into > placed.ticks ? null : placed.start + into
}

export const savedSpan = (span: Span, bars: readonly SpanBar[]): SavedSpan =>
  spanAt(span, barBeatOf(span.from, bars), barBeatOf(span.to, bars))

function readSpan(span: SavedSpan, bars: readonly SpanBar[]): Span | null {
  const from = tickOfBarBeat(span.from, bars)
  const to = tickOfBarBeat(span.to, bars)
  return from === null || to === null || !spanReaches(span, from, to)
    ? null
    : spanAt(span, from, to)
}

export const barsFrom = (ticks: readonly Tick[]): SpanBar[] => {
  let start = 0
  return ticks.map((length) => {
    const bar = { start, ticks: length }
    start += length
    return bar
  })
}

export function readSpans(
  piece: string,
  position: ContentPosition,
  saved: readonly SavedSpan[] | undefined,
  bars: readonly SpanBar[],
): Span[] {
  return (saved ?? []).map((span) => {
    const read = readSpan(span, bars)
    if (!read)
      throw new ContentError(
        piece,
        position,
        `cannot place the ${span.kind} from bar ${span.from.bar} beat ${span.from.beat} to bar ${span.to.bar} beat ${span.to.beat}`,
      )
    return read
  })
}

const barBeat = v.strictObject({
  bar: v.pipe(v.number(), v.integer(), v.minValue(1)),
  beat: v.pipe(v.string(), v.regex(/^(?:\d+:\d+|\d*\.?\d+)$/)),
})
const spanCommon = {
  voice: v.optional(otherVoice),
  from: barBeat,
  to: barBeat,
  hidden: v.optional(v.literal(true)),
  answer: v.optional(v.literal(true)),
  offset: v.optional(partOffsetsSchema),
}
const spanSchema = v.variant('kind', [
  v.strictObject({
    kind: v.picklist(['slur', 'tie']),
    ...spanCommon,
    side: v.optional(v.picklist(['above', 'below'])),
    dashed: v.optional(v.literal(true)),
    editorial: v.optional(v.literal(true)),
    grace: v.optional(v.pipe(v.number(), v.integer(), v.minValue(0))),
    endsOn: v.optional(v.picklist(['above', 'below'])),
    endVoice: v.optional(noteVoice),
  }),
  v.strictObject({
    kind: v.literal('noteLine'),
    ...spanCommon,
    look: v.picklist(NOTE_LINE_LOOKS),
    endsOn: v.optional(v.picklist(['above', 'below'])),
    endVoice: v.optional(noteVoice),
  }),
  v.strictObject({
    kind: v.literal('hairpin'),
    ...spanCommon,
    form: v.picklist(HAIRPIN_FORMS),
    niente: v.optional(v.literal(true)),
    words: v.optional(v.literal(true)),
    pocoAPoco: v.optional(v.literal(true)),
    poco: v.optional(v.literal(true)),
    molto: v.optional(v.literal(true)),
  }),
])
export const spansSchema = list(spanSchema)

export type OnDropped = () => void

function keptSpans(kept: readonly SavedSpan[], from: number, onDropped: OnDropped) {
  if (kept.length < from) onDropped()
  return kept.length > 0 ? kept : undefined
}

export function savedSpans(value: unknown, onDropped: OnDropped): readonly SavedSpan[] | undefined {
  if (value === undefined) return undefined
  if (!Array.isArray(value)) {
    onDropped()
    return undefined
  }
  const kept = value.flatMap((each): SavedSpan[] => {
    const parsed = v.safeParse(spanSchema, each)
    return parsed.success ? [parsed.output] : []
  })
  return keptSpans(kept, value.length, onDropped)
}

export const placeableSpans = (
  spans: readonly SavedSpan[] | undefined,
  bars: readonly SpanBar[],
  onDropped: OnDropped,
): readonly SavedSpan[] | undefined =>
  spans &&
  keptSpans(
    spans.filter((span) => readSpan(span, bars) !== null),
    spans.length,
    onDropped,
  )
