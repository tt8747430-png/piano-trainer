import { isOneOf } from '@piano/ui/lib'
import {
  bySpanStart,
  isCurve,
  voiceOf,
  type HairpinForm,
  type NoteVoice,
  type OtherVoice,
  type SpanKind,
  type Tick,
  spanReaches,
} from '@piano/music'
import type { Draft, DraftRest, DraftSpan, NoteLayer } from '@/entities/piece'

export interface VoicePlace {
  readonly layer: NoteLayer
  readonly voice: NoteVoice
}

export const placeOf = (sign: DraftSpan | DraftRest): VoicePlace => ({
  layer: sign.layer,
  voice: voiceOf(sign),
})

const CURVE_FLAGS = ['dashed', 'editorial'] as const
type CurveFlag = (typeof CURVE_FLAGS)[number]
const HAIRPIN_FLAGS = ['niente', 'words', 'pocoAPoco', 'poco', 'molto'] as const
type HairpinFlag = (typeof HAIRPIN_FLAGS)[number]
export const SPAN_FLAGS = [...CURVE_FLAGS, ...HAIRPIN_FLAGS] as const
export type SpanFlag = (typeof SPAN_FLAGS)[number]

const isCurveFlag = isOneOf(CURVE_FLAGS)

export const takesFlag = (span: DraftSpan, flag: SpanFlag): boolean =>
  isCurveFlag(flag)
    ? span.kind === 'slur' || (span.kind === 'tie' && flag === 'dashed')
    : span.kind === 'hairpin'

const EXCLUDED: Partial<Readonly<Record<HairpinFlag, HairpinFlag>>> = {
  poco: 'molto',
  molto: 'poco',
}

export const spansOn = (draft: Draft, layer: NoteLayer): DraftSpan[] =>
  draft.spans.filter((span) => span.layer === layer && !span.ossia)

export const withSpans = (draft: Draft, spans: readonly DraftSpan[]): Draft =>
  spans.length === draft.spans.length && spans.every((span, i) => span === draft.spans[i])
    ? draft
    : { ...draft, spans: [...spans].sort(bySpanStart) }

export const spanStarting = (
  draft: Draft,
  layer: NoteLayer,
  kind: string,
  from: Tick,
  to?: Tick,
): DraftSpan | undefined => {
  const begun = spansOn(draft, layer).filter((span) => span.kind === kind && span.from === from)
  return begun.find((span) => span.to === to) ?? begun[0]
}

export const spanKindOf = (kind: string): SpanKind | null =>
  kind === 'slur' || kind === 'arch' || kind === 'slurHead' || kind === 'slurTail'
    ? 'slur'
    : kind === 'hairpin' || kind === 'hairpinQualifier'
      ? 'hairpin'
      : kind === 'tie'
        ? 'tie'
        : null

export function changedSpan(
  draft: Draft,
  span: DraftSpan,
  change: (span: DraftSpan) => DraftSpan | null,
): Draft {
  const next = change(span)
  return withSpans(
    draft,
    draft.spans.flatMap((each) => (each === span ? (next ? [next] : []) : [each])),
  )
}

const voiced = (voice: OtherVoice | undefined) => (voice ? { voice } : {})

export type DraftCurve = Extract<DraftSpan, { readonly kind: 'slur' | 'tie' }>

export const isPlainSlur = (span: DraftSpan): span is DraftCurve =>
  span.kind === 'slur' &&
  span.grace === undefined &&
  span.endsOn === undefined &&
  span.endVoice === undefined

export function slurOver(
  draft: Draft,
  layer: NoteLayer,
  from: Tick,
  to: Tick,
  voice: OtherVoice | undefined,
): DraftSpan {
  const kept = spansOn(draft, layer)
    .filter(isPlainSlur)
    .find((span) => span.from === from && voiceOf(span) === (voice ?? 1))
  return kept ? { ...kept, to } : { kind: 'slur', layer, from, to, ...voiced(voice) }
}

export const hairpinOver = (
  layer: NoteLayer,
  from: Tick,
  to: Tick,
  form: HairpinForm,
  voice: OtherVoice | undefined,
): DraftSpan => ({ kind: 'hairpin', layer, from, to, form, ...voiced(voice) })

export function spanFlagged(span: DraftSpan, flag: SpanFlag): boolean {
  if (span.kind === 'hairpin') return !isCurveFlag(flag) && span[flag] === true
  return isCurve(span) && isCurveFlag(flag) && span[flag] === true
}

type DraftHairpin = Extract<DraftSpan, { readonly kind: 'hairpin' }>

export function withSpanFlag(span: DraftSpan, flag: SpanFlag, on: boolean): DraftSpan {
  if (!takesFlag(span, flag)) return span
  if (span.kind === 'hairpin') return isCurveFlag(flag) ? span : hairpinFlagged(span, flag, on)
  return isCurve(span) && isCurveFlag(flag) ? curveFlagged(span, flag, on) : span
}

function curveFlagged(span: DraftCurve, flag: CurveFlag, on: boolean): DraftCurve {
  const next: { -readonly [K in keyof DraftCurve]: DraftCurve[K] } = { ...span }
  for (const each of on ? CURVE_FLAGS : [flag]) delete next[each]
  if (on) next[flag] = true
  return next
}

function hairpinFlagged(span: DraftHairpin, flag: HairpinFlag, on: boolean): DraftHairpin {
  const next: { -readonly [K in keyof DraftHairpin]: DraftHairpin[K] } = { ...span }
  delete next[flag]
  const other = EXCLUDED[flag]
  if (on && other) delete next[other]
  if (on) next[flag] = true
  return next
}

type TickMove = (tick: Tick) => Tick | null

export function timeMoved(
  draft: Draft,
  move: TickMove,
  on: (place: VoicePlace) => boolean = () => true,
): Draft {
  const spans = draft.spans.flatMap((span) => {
    if (!on(placeOf(span))) return [span]
    const from = move(span.from)
    const to = move(span.to)
    if (from === span.from && to === span.to) return [span]
    return from === null || to === null || !spanReaches(span, from, to)
      ? []
      : [{ ...span, from, to }]
  })
  const rests = draft.rests.flatMap((rest) => {
    if (!on(placeOf(rest))) return [rest]
    const startTick = move(rest.startTick)
    if (startTick === rest.startTick) return [rest]
    return startTick === null ? [] : [{ ...rest, startTick }]
  })
  const same =
    spans.length === draft.spans.length &&
    spans.every((span, i) => span === draft.spans[i]) &&
    rests.length === draft.rests.length &&
    rests.every((rest, i) => rest === draft.rests[i])
  return same ? draft : { ...draft, spans, rests }
}

export const pushedFrom =
  (at: Tick, by: Tick): TickMove =>
  (tick) =>
    tick >= at ? tick + by : tick

export const closedOver =
  (from: Tick, to: Tick): TickMove =>
  (tick) =>
    tick >= to ? tick - (to - from) : tick > from ? null : tick
