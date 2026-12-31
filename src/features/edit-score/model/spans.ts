import {
  bySpanStart,
  voiceOf,
  type HairpinForm,
  type OtherVoice,
  type SpanKind,
  type Tick,
  spanReaches,
} from '@piano/music'
import type { Draft, DraftSpan, NoteLayer } from '@/entities/piece'

export const SPAN_FLAGS = ['dashed', 'niente', 'words', 'pocoAPoco', 'poco', 'molto'] as const
export type SpanFlag = (typeof SPAN_FLAGS)[number]

export const takesFlag = (span: DraftSpan, flag: SpanFlag): boolean =>
  span.kind !== 'noteLine' && (span.kind === 'hairpin') === (flag !== 'dashed')

const EXCLUDED: Partial<Readonly<Record<SpanFlag, SpanFlag>>> = { poco: 'molto', molto: 'poco' }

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

export function slurOver(
  draft: Draft,
  layer: NoteLayer,
  from: Tick,
  to: Tick,
  voice: OtherVoice | undefined,
): DraftSpan {
  const kept = spansOn(draft, layer).find(
    (span) =>
      span.kind === 'slur' &&
      span.grace === undefined &&
      span.from === from &&
      voiceOf(span) === (voice ?? 1),
  )
  return kept?.kind === 'slur'
    ? { ...kept, to }
    : { kind: 'slur', layer, from, to, ...voiced(voice) }
}

export const hairpinOver = (
  layer: NoteLayer,
  from: Tick,
  to: Tick,
  form: HairpinForm,
  voice: OtherVoice | undefined,
): DraftSpan => ({ kind: 'hairpin', layer, from, to, form, ...voiced(voice) })

export function spanFlagged(span: DraftSpan, flag: SpanFlag): boolean {
  if (span.kind === 'noteLine') return false
  if (span.kind !== 'hairpin') return flag === 'dashed' && span.dashed === true
  return flag !== 'dashed' && span[flag] === true
}

type DraftHairpin = Extract<DraftSpan, { readonly kind: 'hairpin' }>
type HairpinFlag = Exclude<SpanFlag, 'dashed'>

export function withSpanFlag(span: DraftSpan, flag: SpanFlag, on: boolean): DraftSpan {
  if (span.kind === 'noteLine') return span
  if (span.kind !== 'hairpin') {
    if (flag !== 'dashed') return span
    const { dashed: _was, ...rest } = span
    return on ? { ...rest, dashed: true } : rest
  }
  return flag === 'dashed' ? span : hairpinFlagged(span, flag, on)
}

function hairpinFlagged(span: DraftHairpin, flag: HairpinFlag, on: boolean): DraftHairpin {
  const next: { -readonly [K in keyof DraftHairpin]: DraftHairpin[K] } = { ...span }
  delete next[flag]
  const other = EXCLUDED[flag]
  if (on && other && other !== 'dashed') delete next[other]
  if (on) next[flag] = true
  return next
}

type TickMove = (tick: Tick) => Tick | null

export function timeMoved(
  draft: Draft,
  move: TickMove,
  on: (layer: NoteLayer) => boolean = () => true,
): Draft {
  const spans = draft.spans.flatMap((span) => {
    if (!on(span.layer)) return [span]
    const from = move(span.from)
    const to = move(span.to)
    if (from === span.from && to === span.to) return [span]
    return from === null || to === null || !spanReaches(span, from, to)
      ? []
      : [{ ...span, from, to }]
  })
  const rests = draft.rests.flatMap((rest) => {
    if (!on(rest.layer)) return [rest]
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
