import {
  bySpanStart,
  graceOf,
  voiceOf,
  type NoteLineLook,
  type NoteVoice,
  type Tick,
} from '@piano/music'
import {
  crossingTo,
  layerStaff,
  playersOf,
  type Draft,
  type DraftSpan,
  type NoteLayer,
} from '@/entities/piece'
import { endPlaceOf, samePlace, spanBetween } from './moved-spans'
import { selectionSpan } from './caret-moves'
import { notesOf } from './notes'
import { placeOf, withSpans, type VoicePlace } from './spans'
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

interface JoinedEnds {
  readonly start: ChosenEnd
  readonly end: ChosenEnd
}

function endsChosen(state: EditorState): JoinedEnds | null {
  const { draft, layer, selection } = state
  if (layer === 'chords' || !selection) return null
  const headLayer = selection.staffHead ?? layer
  if (headLayer !== layer && !sameInstrument(draft, layer, headLayer)) return null
  const anchor = endIn(draft, layer, selection.anchor)
  const head = endIn(draft, headLayer, selection.head)
  if (!anchor || !head || anchor.tick === head.tick) return null
  const [start, end] = anchor.tick < head.tick ? [anchor, head] : [head, anchor]
  return start.layer !== end.layer && !crossingTo(start.layer, end.layer) ? null : { start, end }
}

const shareVoice = ({ start, end }: JoinedEnds): boolean =>
  start.layer === end.layer && start.voices.some((each) => end.voices.includes(each))

const joined = (
  { voice }: EditorState,
  { start, end }: JoinedEnds,
  own: { readonly kind: 'slur' } | { readonly kind: 'noteLine'; readonly look: NoteLineLook },
): DraftSpan | null => {
  const place = (at: ChosenEnd): VoicePlace => ({ layer: at.layer, voice: voiceIn(at, voice) })
  return spanBetween(
    { ...own, layer: start.layer, from: start.tick, to: end.tick },
    place(start),
    place(end),
  )
}

export function slurAcross(state: EditorState): DraftSpan | null {
  const ends = endsChosen(state)
  return ends && !shareVoice(ends) ? joined(state, ends, { kind: 'slur' }) : null
}

function endsInStaff(state: EditorState): JoinedEnds | null {
  const { draft, layer, selection, caret, voice } = state
  if (layer === 'chords' || selection?.staffHead !== undefined) return null
  const { from, to } = selection ? selectionSpan(selection) : { from: caret, to: caret + 1 }
  const notes = notesOf(draft, layer)
  const chosen = notes.filter((n) => n.startTick >= from && n.startTick < to)
  const [first] = chosen
  if (!first) return null
  const starts = chosen.filter((n) => n.startTick === first.startTick).map(voiceOf)
  const start = { layer, tick: first.startTick, voices: starts }
  const own = voiceIn(start, voice)
  const sung = notes.filter((n) => voiceOf(n) === own && n.startTick > first.startTick)
  const tick = sung.findLast((n) => n.startTick < to)?.startTick ?? sung[0]?.startTick
  return tick === undefined ? null : { start, end: { layer, tick, voices: [own] } }
}

export function noteLineAcross(state: EditorState, look: NoteLineLook): DraftSpan | null {
  const ends = endsChosen(state) ?? endsInStaff(state)
  return ends && joined(state, ends, { kind: 'noteLine', look })
}

export const sameCurve = (a: DraftSpan) => (b: DraftSpan) =>
  a.kind === b.kind &&
  !b.ossia &&
  graceOf(a) === graceOf(b) &&
  a.from === b.from &&
  a.to === b.to &&
  samePlace(placeOf(a), placeOf(b)) &&
  samePlace(endPlaceOf(a), endPlaceOf(b))

const sameLook = (a: DraftSpan) => (b: DraftSpan) =>
  sameCurve(a)(b) && (a.kind !== 'noteLine' || b.kind !== 'noteLine' || a.look === b.look)

export const areDrawn = (draft: Draft, curves: readonly DraftSpan[]): boolean =>
  curves.length > 0 && curves.every((curve) => draft.spans.some(sameLook(curve)))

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
