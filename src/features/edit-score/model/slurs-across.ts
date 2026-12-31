import { bySpanStart, voiceOf, type NoteVoice, type Tick } from '@piano/music'
import {
  crossingTo,
  layerStaff,
  playersOf,
  type Draft,
  type DraftSpan,
  type NoteLayer,
} from '@/entities/piece'
import { endPlaceOf, placeOf, samePlace, spanBetween, type VoicePlace } from './moved-spans'
import { notesOf } from './notes'
import { withSpans } from './spans'
import type { EditorState, TickSpan } from './state'

interface ChosenEnd {
  readonly layer: NoteLayer
  readonly tick: Tick
  readonly voices: readonly NoteVoice[]
}

export const sameInstrument = (draft: Draft, one: NoteLayer, other: NoteLayer): boolean =>
  playersOf(draft)
    .flatMap((player) => player.instruments)
    .some(({ staves }) => [one, other].every((layer) => staves.includes(layerStaff(layer))))

function endIn(draft: Draft, layer: NoteLayer, { from, to }: TickSpan): ChosenEnd | null {
  const struck = notesOf(draft, layer).filter((n) => n.startTick >= from && n.startTick < to)
  const [first] = struck
  if (!first) return null
  const voices = struck.filter((n) => n.startTick === first.startTick).map(voiceOf)
  return { layer, tick: first.startTick, voices }
}

const voiceIn = ({ voices }: ChosenEnd, chosen: NoteVoice): NoteVoice =>
  voices.includes(chosen) ? chosen : (voices.toSorted((a, b) => a - b)[0] ?? 1)

export function slurAcross(state: EditorState): DraftSpan | null {
  const { draft, layer, selection, voice } = state
  if (layer === 'chords' || !selection) return null
  const headLayer = selection.staffHead ?? layer
  if (headLayer !== layer && !sameInstrument(draft, layer, headLayer)) return null
  const anchor = endIn(draft, layer, selection.anchor)
  const head = endIn(draft, headLayer, selection.head)
  if (!anchor || !head || anchor.tick === head.tick) return null
  if (headLayer === layer && anchor.voices.some((each) => head.voices.includes(each))) return null
  const [start, end] = anchor.tick < head.tick ? [anchor, head] : [head, anchor]
  if (start.layer !== end.layer && !crossingTo(start.layer, end.layer)) return null
  const place = (at: ChosenEnd): VoicePlace => ({ layer: at.layer, voice: voiceIn(at, voice) })
  return spanBetween(
    { kind: 'slur', layer: start.layer, from: start.tick, to: end.tick },
    place(start),
    place(end),
  )
}

const graceOf = (span: DraftSpan) => (span.kind === 'hairpin' ? undefined : span.grace)

export const sameCurve = (a: DraftSpan) => (b: DraftSpan) =>
  a.kind === b.kind &&
  !b.ossia &&
  graceOf(a) === graceOf(b) &&
  a.from === b.from &&
  a.to === b.to &&
  samePlace(placeOf(a), placeOf(b)) &&
  samePlace(endPlaceOf(a), endPlaceOf(b))

export const areDrawn = (draft: Draft, curves: readonly DraftSpan[]): boolean =>
  curves.length > 0 && curves.every((curve) => draft.spans.some(sameCurve(curve)))

export function curvesToggled(
  draft: Draft,
  curves: readonly DraftSpan[],
  turnsOn?: boolean,
): Draft {
  const already = areDrawn(draft, curves)
  if (turnsOn === already) return draft
  const others = draft.spans.filter((span) => !curves.some((curve) => sameCurve(curve)(span)))
  return withSpans(draft, already ? others : [...others, ...curves].sort(bySpanStart))
}
