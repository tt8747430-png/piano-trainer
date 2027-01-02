import {
  endStaffOf,
  endVoiceOf,
  graceOf,
  hairpinQualifier,
  hairpinWords,
  LETTERS,
  partitionPoint,
  voiceOf,
  topLineStep,
  voiceStem,
  type CurveSide,
  type Midi,
  type Tick,
} from '@piano/music'
import { escapeXml } from './escape'
import { chordId, graceId, layerNumber, markId, noteId, restId, spanKindId } from './ids'
import {
  clefIn,
  crossedStaff,
  type Measure,
  type Score,
  type ScoreEvent,
  type ScoreSpan,
  type ScoreVoice,
  type StaffId,
} from './types'
import { barRestOf } from './drawn'
import { ticksOf } from './values'
import type { DrawnBar } from './written-bars'

interface SpanStart {
  readonly id: string
  readonly event: string
  readonly layer: number
  readonly measure: number
}

export interface PlannedSpan {
  readonly span: ScoreSpan
  readonly start?: SpanStart
  readonly end?: string
  readonly first: number
  readonly last: number
  readonly barsOn: number
  readonly stamps: { readonly from: number; readonly to: number }
  readonly side?: CurveSide
}

export interface SpanPlan {
  readonly byEnd: ReadonlyMap<string, readonly PlannedSpan[]>
  readonly byStart: ReadonlyMap<string, readonly PlannedSpan[]>
  readonly loose: ReadonlyMap<number, readonly PlannedSpan[]>
}

type VoicesOf = (measure: Measure, staff: StaffId) => readonly ScoreVoice[] | undefined

export const eventId = (staff: StaffId, event: ScoreEvent, layer: number): string =>
  event.kind === 'rest'
    ? restId(staff, event.tick, layer, event.hidden)
    : event.notes.length === 1
      ? noteId(staff, event.tick, layer, 0)
      : chordId(staff, event.tick, layer)

function headId(staff: StaffId, event: ScoreEvent, layer: number, pitch: Midi | undefined): string {
  const at =
    event.kind === 'rest' || pitch === undefined
      ? -1
      : event.notes.findIndex((n) => n.midi === pitch)
  return at < 0 ? eventId(staff, event, layer) : noteId(staff, event.tick, layer, at)
}

function startId(staff: StaffId, event: ScoreEvent, layer: number, span: ScoreSpan): string {
  if (span.kind === 'noteLine') return lineEndId(staff, event, layer, lineStartsAt(span))
  const grace = graceOf(span)
  return grace !== undefined && event.marks?.grace?.[grace]
    ? graceId(staff, event.tick, layer, grace)
    : headId(staff, event, layer, span.pitch)
}

const endId = (staff: StaffId, event: ScoreEvent, layer: number, span: ScoreSpan): string =>
  span.kind === 'noteLine'
    ? lineEndId(staff, event, layer, lineEndsAt(span))
    : headId(staff, event, layer, span.pitch)

function lineEndId(staff: StaffId, event: ScoreEvent, layer: number, faces: 'top' | 'bottom') {
  const notes = event.kind === 'rest' ? [] : event.notes.toSorted((a, b) => a.midi - b.midi)
  const pitch = notes.at(faces === 'top' ? -1 : 0)?.midi
  return headId(staff, event, layer, pitch)
}

const lineStartsAt = (span: ScoreSpan) => (endStaffOf(span) === 'below' ? 'bottom' : 'top')
const lineEndsAt = (span: ScoreSpan) => (endStaffOf(span) === 'above' ? 'bottom' : 'top')

const begins = (event: ScoreEvent, span: ScoreSpan): boolean =>
  span.kind !== 'tie' || span.grace !== undefined
    ? spanOpens(event, span.from)
    : event.kind === 'notes' &&
      event.notes.some(
        (n) => n.midi === span.pitch && event.tick - (n.into ?? 0) === span.from && !n.tie,
      )

export const spanOpens = (event: ScoreEvent, at: Tick): boolean =>
  event.tick === at && (event.kind === 'rest' || event.notes.some((n) => !n.into))

const closes = (event: ScoreEvent, span: ScoreSpan): boolean => {
  if (event.kind === 'rest') return event.tick === span.to
  if (span.kind === 'tie')
    return event.tick === span.to && event.notes.some((n) => n.midi === span.pitch && !n.into)
  if (span.kind === 'hairpin') return spanOpens(event, span.to)
  return event.notes.some((n) => event.tick - (n.into ?? 0) === span.to && !n.tie)
}

const endStaff = (span: ScoreSpan): StaffId => {
  const crossing = endStaffOf(span)
  return crossing ? crossedStaff(span.staff, crossing) : span.staff
}

const measureAt = (measures: readonly Measure[], tick: Tick): number =>
  Math.max(0, partitionPoint(measures, (measure) => measure.startTick <= tick) - 1)

const spanPlace = (staff: StaffId, voice: number, tick: Tick): string => `${staff} ${voice} ${tick}`

const struckAt = (event: ScoreEvent): ReadonlySet<Tick> =>
  new Set([
    event.tick,
    ...(event.kind === 'rest' ? [] : event.notes.map((n) => event.tick - (n.into ?? 0))),
  ])

function add<K, V>(map: Map<K, V[]>, key: K, value: V) {
  const held = map.get(key)
  if (held) held.push(value)
  else map.set(key, [value])
}

export const startOf = (score: Score): Tick => score.measures[0]?.startTick ?? 0

export const endOf = (score: Score): Tick => {
  const last = score.measures.at(-1)
  return last ? last.startTick + last.ticks : 0
}

function stemsDown(event: ScoreEvent, middle: number): boolean {
  if (event.kind !== 'notes') return false
  if (event.marks?.stem) return event.marks.stem === 'down'
  const steps = event.notes.map((n) => n.octave * 7 + LETTERS.indexOf(n.spelled.letter))
  return Math.max(...steps) + Math.min(...steps) >= 2 * middle
}

function phraseSide(score: Score, span: ScoreSpan, voicesOf: VoicesOf): CurveSide {
  const under = score.measures
    .slice(measureAt(score.measures, span.from), measureAt(score.measures, span.to) + 1)
    .map((measure) => ({
      middle: topLineStep(clefIn(measure, span.staff)) - 4,
      voices: voicesOf(measure, span.staff) ?? [],
    }))
  if (under.some(({ voices }) => voices.length > 1))
    return voiceStem(span.voice ?? 1) === 'up' ? 'above' : 'below'
  return under.some(({ middle, voices }) =>
    voices.some(({ events }) =>
      events.some(
        (event) => event.tick >= span.from && event.tick <= span.to && stemsDown(event, middle),
      ),
    ),
  )
    ? 'above'
    : 'below'
}

const gracedPhraseSide = (
  score: Score,
  span: ScoreSpan,
  voicesOf: VoicesOf,
): CurveSide | undefined =>
  span.kind === 'slur' && span.grace !== undefined && span.to !== span.from
    ? phraseSide(score, span, voicesOf)
    : undefined

export const brokenSlursOneSided = (
  score: Score,
  written: readonly ScoreSpan[],
  { from, to }: { readonly from: Tick; readonly to: Tick },
  voicesOf: VoicesOf,
): readonly ScoreSpan[] =>
  written.map((span) =>
    span.kind === 'slur' &&
    span.side === undefined &&
    endStaffOf(span) === undefined &&
    span.from < to &&
    span.to >= from &&
    (span.from < from || span.to >= to)
      ? { ...span, side: phraseSide(score, span, voicesOf) }
      : span,
  )

export interface BarRange {
  readonly from: number
  readonly to: number
}

export function planSpans(
  score: Score,
  written: readonly ScoreSpan[],
  staves: readonly StaffId[],
  voicesOf: VoicesOf,
  drawn: readonly DrawnBar[],
  bars?: BarRange,
): SpanPlan {
  const firstBar = bars?.from ?? 0
  const run = { ...score, measures: score.measures.slice(firstBar, bars?.to) }
  const opens = startOf(run)
  const closing = endOf(run)
  const sided = bars
    ? brokenSlursOneSided(score, written, { from: opens, to: closing }, voicesOf)
    : written
  const spans = sided.filter(
    (span) =>
      staves.includes(span.staff) &&
      span.from < closing &&
      (span.kind === 'hairpin' && span.from < opens ? span.to > opens : span.to >= opens),
  )
  const beginning = new Map<string, ScoreSpan[]>()
  const ending = new Map<string, ScoreSpan[]>()
  for (const span of spans) {
    add(beginning, spanPlace(span.staff, voiceOf(span), span.from), span)
    add(ending, spanPlace(endStaff(span), endVoiceOf(span), span.to), span)
  }
  const starts = new Map<ScoreSpan, SpanStart>()
  const ends = new Map<ScoreSpan, { readonly id: string; readonly event: string }>()
  for (const { first: index, sign } of drawn) {
    const measure = score.measures[index]
    if (!measure || sign) continue
    for (const staff of staves) {
      ;(voicesOf(measure, staff) ?? []).forEach((voice, v) => {
        const layer = layerNumber(voice, v)
        const sings = voice.voice ?? 1
        const barRest = barRestOf(voice.events, measure, score.meter)
        for (const event of barRest ? [barRest] : voice.events) {
          const places = [...struckAt(event)].map((tick) => spanPlace(staff, sings, tick))
          for (const span of places.flatMap((place) => beginning.get(place) ?? []))
            if (!starts.has(span) && begins(event, span))
              starts.set(span, {
                id: startId(staff, event, layer, span),
                event: eventId(staff, event, layer),
                layer,
                measure: index,
              })
          for (const span of places.flatMap((place) => ending.get(place) ?? []))
            if (!ends.has(span) && closes(event, span))
              ends.set(span, {
                id: endId(staff, event, layer, span),
                event: eventId(staff, event, layer),
              })
        }
      })
    }
  }
  const placeOf = (tick: Tick) =>
    Math.max(
      0,
      partitionPoint(drawn, ({ first }) => (score.measures[first]?.startTick ?? 0) <= tick) - 1,
    )
  const byEnd = new Map<string, PlannedSpan[]>()
  const byStart = new Map<string, PlannedSpan[]>()
  const loose = new Map<number, PlannedSpan[]>()
  for (const span of spans) {
    const start = starts.get(span)
    const end = ends.get(span)
    if (start && start.id === end?.id) continue
    if (span.kind === 'noteLine' && !start && !end) continue
    const side = gracedPhraseSide(score, span, voicesOf)
    const from = placeOf(start ? (score.measures[start.measure]?.startTick ?? 0) : span.from)
    const to = placeOf(span.to)
    const planned: PlannedSpan = {
      span,
      ...(side ? { side } : {}),
      ...(start ? { start } : {}),
      ...(end ? { end: end.id } : {}),
      first: drawn[from]?.first ?? firstBar,
      last: drawn[to]?.first ?? firstBar,
      barsOn: to - from,
      stamps: {
        from: span.from < opens ? 0 : stampIn(score, drawn[from], span.from),
        to: stampIn(score, drawn[to], Math.min(span.to, closing)),
      },
    }
    if (start) add(byStart, start.event, planned)
    if (start && end) add(byEnd, end.event, planned)
    else add(loose, planned.first, planned)
  }
  return { byEnd, byStart, loose }
}

function stampIn(score: Score, bar: DrawnBar | undefined, tick: Tick): number {
  const measure = bar && score.measures[bar.first]
  const last = bar && score.measures[bar.first + bar.count - 1]
  if (!measure || !last) return 1
  const unit = ticksOf({ value: measure.time.unit, dots: 0 }, score.meter)
  const covered = last.startTick + last.ticks - measure.startTick
  return 1 + ((tick - measure.startTick) * measure.ticks) / covered / unit
}

const spanXmlId = (planned: PlannedSpan, kind: string = planned.span.kind): string =>
  markId(
    planned.span.staff,
    planned.span.from,
    planned.start?.layer ?? voiceOf(planned.span),
    `${spanKindId(kind, planned.span.to)}${planned.span.pitch === undefined ? '' : `_${planned.span.pitch}`}`,
  )

function openLine({ span, start, end }: PlannedSpan): string {
  if (start && end) return ''
  const crossing = endStaffOf(span)
  const leaning = crossing ? (crossing === 'above' ? ' rising' : ' falling') : ''
  return `${start ? ` from-${start.id}` : ` to-${end}`}${leaning}`
}

export function spanElement(
  planned: PlannedSpan,
  staff: number,
  ends: string,
  above = false,
): string {
  const side = above ? 'above' : 'below'
  const { span } = planned
  const id = spanXmlId(planned)
  const offset = span.offset ?? {}
  if (span.kind === 'noteLine')
    return `<gliss xml:id="${id}" type="note-line ${span.look}${openLine(planned)}" staff="${staff}" ${ends}/>`
  if (span.kind !== 'hairpin') {
    if (span.kind === 'tie') {
      const curve = span.side ? ` curvedir="${span.side}"` : ''
      const leans =
        span.endsOn && planned.start && planned.end
          ? ` type="from-${planned.start.id} to-${planned.end}"`
          : ''
      return `<tie xml:id="${id}" staff="${staff}" ${ends}${curve}${span.dashed ? ' lform="dashed"' : ''}${leans}/>`
    }
    const curve = span.side ?? planned.side
    const side = curve ? ` curvedir="${curve}"` : ''
    const vo = offset.slur?.y ?? 0
    const head = offset.slurHead?.y ?? 0
    const tail = offset.slurTail?.y ?? 0
    const ho = offset.slur?.x ?? 0
    const headX = ho + (offset.slurHead?.x ?? 0)
    const tailX = ho + (offset.slurTail?.x ?? 0)
    const arch = offset.arch
    const place = `${vo + head || vo + tail ? ` startvo="${vo + head}" endvo="${vo + tail}"` : ''}${headX || tailX ? ` startho="${headX}" endho="${tailX}"` : ''}${arch?.y ? ` bulge="${arch.y} ${50 + arch.x}"` : ''}`
    return `<slur xml:id="${id}" staff="${staff}" ${ends}${side}${place}${span.dashed ? ' lform="dashed"' : ''}${span.editorial ? ' type="editorial"' : ''}/>`
  }
  const vo = offset.hairpin?.y
  const ho = offset.hairpin?.x
  const moved = `${vo ? ` vo="${vo}"` : ''}${ho ? ` ho="${ho}"` : ''}`
  if (span.words)
    return `<dir xml:id="${id}" type="hairpin-words" staff="${staff}" place="${side}" ${ends}${moved} extender="true" lform="dashed"><rend fontstyle="italic">${escapeXml(hairpinWords(span))}</rend></dir>`
  return `<hairpin xml:id="${id}" staff="${staff}" form="${span.form === 'cresc' ? 'cres' : 'dim'}"${span.niente ? ' niente="true"' : ''}${above ? ' place="above"' : ''} ${ends}${moved}/>`
}

export function qualifierElement(
  planned: PlannedSpan,
  staff: number,
  ref: string,
  above = false,
): string | null {
  const { span } = planned
  if (span.kind !== 'hairpin' || span.words || !hairpinQualifier(span)) return null
  const vo = span.offset?.hairpinQualifier?.y
  const ho = span.offset?.hairpinQualifier?.x
  return `<dir xml:id="${spanXmlId(planned, 'hairpinQualifier')}"${vo ? ` vo="${vo}"` : ''}${ho ? ` ho="${ho}"` : ''} staff="${staff}" ${ref} place="${above ? 'above' : 'below'}"><rend fontstyle="italic">${hairpinQualifier(span)}</rend></dir>`
}

export const startsBefore = ({ stamps }: PlannedSpan): boolean => stamps.from === 0

export function looseEnds({ start, end, barsOn, stamps }: PlannedSpan): string {
  const from = start ? `startid="#${start.id}"` : `tstamp="${stamps.from}"`
  const to = end ? `endid="#${end}"` : `tstamp2="${barsOn}m+${stamps.to}"`
  return `${from} ${to}`
}
