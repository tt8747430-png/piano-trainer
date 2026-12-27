import type { CurveSide, NoteMarks } from './marks'
import type { PartOffsets } from './offset'
import type { Hand } from './fingering'
import type { Tick } from './time'
import type { OtherVoice } from './voice'

export const SPAN_KINDS = ['slur', 'hairpin'] as const
export type SpanKind = (typeof SPAN_KINDS)[number]
export const isSpanKind = (kind: string): kind is SpanKind =>
  SPAN_KINDS.some((each) => each === kind)

export const HAIRPIN_FORMS = ['cresc', 'dim'] as const
export type HairpinForm = (typeof HAIRPIN_FORMS)[number]

interface SpanCommon<At> {
  readonly voice?: OtherVoice
  readonly from: At
  readonly to: At
  readonly hidden?: true
  readonly answer?: true
  readonly offset?: PartOffsets
}

export interface SlurSpan<At = Tick> extends SpanCommon<At> {
  readonly kind: 'slur'
  readonly side?: CurveSide
  readonly dashed?: true
  readonly grace?: number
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

export type Span<At = Tick> = SlurSpan<At> | HairpinSpan<At>

export const spanAt = <A, B>(span: Span<A>, from: B, to: B): Span<B> =>
  span.kind === 'slur' ? { ...span, from, to } : { ...span, from, to }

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

export const spanReaches = (span: Span<unknown>, from: number, to: number): boolean =>
  to > from || (to === from && span.kind === 'slur' && span.grace !== undefined)

export const bySpanStart = <At extends number>(a: Span<At>, b: Span<At>): number =>
  a.from - b.from || b.to - a.to

export const spanVoice = (span: { readonly voice?: OtherVoice }): number => span.voice ?? 1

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
