import { bySpanStart, voiceOf, type NoteVoice, type Tick } from '@piano/music'
import {
  crossingTo,
  layerStaff,
  playersOf,
  type Draft,
  type DraftSpan,
  type NoteLayer,
} from '@/entities/piece'
import { endPlaceOf, placeOf, spanBetween, type VoicePlace } from './moved-spans'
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

const samePlace = (a: VoicePlace, b: VoicePlace) => a.layer === b.layer && a.voice === b.voice

const sameSlur = (a: DraftSpan) => (b: DraftSpan) =>
  b.kind === 'slur' &&
  !b.ossia &&
  a.from === b.from &&
  a.to === b.to &&
  samePlace(placeOf(a), placeOf(b)) &&
  samePlace(endPlaceOf(a), endPlaceOf(b))

export const isSlurred = (draft: Draft, slur: DraftSpan): boolean =>
  draft.spans.some(sameSlur(slur))

export function slurToggled(draft: Draft, slur: DraftSpan, turnsOn?: boolean): Draft {
  const already = isSlurred(draft, slur)
  if (turnsOn === already) return draft
  return withSpans(
    draft,
    already
      ? draft.spans.filter((span) => !sameSlur(slur)(span))
      : [...draft.spans, slur].sort(bySpanStart),
  )
}
