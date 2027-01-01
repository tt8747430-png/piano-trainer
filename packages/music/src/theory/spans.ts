import type { Crossing, CurveSide, NoteMarks } from './marks'
import type { PartOffsets } from './offset'
import type { Hand } from './fingering'
import type { Midi } from './pitch'
import type { Tick } from './time'
import { voiceOf, type NoteVoice, type OtherVoice } from './voice'

export const SPAN_KINDS = ['slur', 'tie', 'hairpin', 'noteLine'] as const
export type SpanKind = (typeof SPAN_KINDS)[number]
export const isSpanKind = (kind: string): kind is SpanKind =>
  SPAN_KINDS.some((each) => each === kind)

export const HAIRPIN_FORMS = ['cresc', 'dim'] as const
export type HairpinForm = (typeof HAIRPIN_FORMS)[number]

export const NOTE_LINE_LOOKS = ['solid', 'dashed', 'arrow', 'dashed-arrow', 'wavy'] as const
export type NoteLineLook = (typeof NOTE_LINE_LOOKS)[number]

interface SpanCommon<At> {
  readonly voice?: OtherVoice
  readonly from: At
  readonly to: At
  readonly hidden?: true
  readonly answer?: true
  readonly offset?: PartOffsets
}

export interface CurveSpan<At = Tick> extends SpanCommon<At> {
  readonly kind: 'slur' | 'tie'
  readonly side?: CurveSide
  readonly dashed?: true
  readonly editorial?: true
  readonly grace?: number
  readonly endsOn?: Crossing
  readonly endVoice?: NoteVoice
}

interface NoteLineSpan<At = Tick> extends SpanCommon<At> {
  readonly kind: 'noteLine'
  readonly look: NoteLineLook
  readonly endsOn?: Crossing
  readonly endVoice?: NoteVoice
}

export interface HairpinSpan<At = Tick> extends SpanCommon<At> {
  readonly kind: 'hairpin'
  readonly form: HairpinForm
  readonly niente?: true
  readonly words?: true
  readonly pocoAPoco?: true
  readonly poco?: true
  readonly molto?: true
}

export type Span<At = Tick> = CurveSpan<At> | NoteLineSpan<At> | HairpinSpan<At>

export const spanAt = <A, B>(span: Span<A>, from: B, to: B): Span<B> =>
  span.kind === 'hairpin'
    ? { ...span, from, to }
    : span.kind === 'noteLine'
      ? { ...span, from, to }
      : { ...span, from, to }

export const endStaffOf = (span: Span<unknown>): Crossing | undefined =>
  span.kind === 'hairpin' ? undefined : span.endsOn

export const endVoiceOf = (span: Span<unknown>): NoteVoice =>
  (span.kind === 'hairpin' ? undefined : span.endVoice) ?? voiceOf(span)

export const hairpinQualifier = (span: HairpinSpan<unknown>): string =>
  span.poco ? 'poco' : span.molto ? 'molto' : ''

export const hairpinWords = (span: HairpinSpan<unknown>): string =>
  [
    span.pocoAPoco ? 'poco a poco' : '',
    hairpinQualifier(span),
    span.form === 'cresc' ? 'cresc.' : 'dim.',
  ]
    .filter(Boolean)
    .join(' ')

export const isCurveKind = (kind: string): kind is 'slur' | 'tie' =>
  kind === 'slur' || kind === 'tie'

export const isCurve = <S extends { readonly kind: SpanKind }>(
  span: S,
): span is Extract<S, { readonly kind: 'slur' | 'tie' }> => isCurveKind(span.kind)

export const graceOf = (span: Span<unknown>): number | undefined =>
  isCurve(span) ? span.grace : undefined

export const spanReaches = (span: Span<unknown>, from: number, to: number): boolean =>
  to > from || (to === from && graceOf(span) !== undefined)

export const bySpanStart = <At extends number>(a: Span<At>, b: Span<At>): number =>
  a.from - b.from || b.to - a.to

export interface RestMarks {
  readonly startTick: Tick
  readonly durationTicks: Tick
  readonly marks: NoteMarks
  readonly voice?: OtherVoice
}

export interface PartPlace {
  readonly hand: Hand | 'staff'
  readonly staff?: number
}

export type PlacedSpan = Span & PartPlace
export type PlacedRest = RestMarks & PartPlace

export const samePart = (a: PartPlace, b: PartPlace): boolean =>
  a.hand === b.hand && (a.hand !== 'staff' || (a.staff ?? 0) === (b.staff ?? 0))

export function endPartOf(span: PlacedSpan): PartPlace {
  const crossing = endStaffOf(span)
  if (!crossing) return span
  return span.hand === 'staff'
    ? { hand: 'staff', staff: (span.staff ?? 0) + (crossing === 'below' ? 1 : -1) }
    : { hand: crossing === 'below' ? 'lh' : 'rh' }
}

interface Pitched {
  readonly midi: Midi
  readonly voice?: OtherVoice
  readonly startTick: Tick
  readonly durationTicks: Tick
  readonly marks?: NoteMarks
}

export interface TiedPitch<Note> {
  readonly start: Note
  readonly end: Note
  readonly midi: Midi
}

export function tiedPitches<Note extends Pitched>(
  span: CurveSpan,
  starting: readonly Note[],
  ending: readonly Note[],
): TiedPitch<Note>[] {
  const starts = starting.filter((n) => voiceOf(n) === voiceOf(span) && n.startTick === span.from)
  const ends = ending.filter((n) => voiceOf(n) === endVoiceOf(span) && n.startTick === span.to)
  return ends.flatMap((end) => {
    const { grace } = span
    const start = starts.find((n) =>
      grace === undefined ? n.midi === end.midi : n.marks?.grace?.[grace]?.midi === end.midi,
    )
    return start ? [{ start, end, midi: end.midi }] : []
  })
}

export function onOneStaff(span: Span): Span {
  if (span.kind === 'hairpin') return span
  const { endsOn: _staff, endVoice: _voice, ...own } = span
  return own
}
