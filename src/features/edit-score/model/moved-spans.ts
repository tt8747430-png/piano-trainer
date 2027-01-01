import type { PlacedNote } from '@piano/music/arrangement'
import {
  endStaffOf,
  endVoiceOf,
  voiceField,
  voiceOf,
  type NoteVoice,
  type Tick,
} from '@piano/music'
import {
  crossingTo,
  layerAcross,
  type Draft,
  type DraftRest,
  type DraftSpan,
  type NoteLayer,
} from '@/entities/piece'
import { notesOf } from './notes'

export interface VoicePlace {
  readonly layer: NoteLayer
  readonly voice: NoteVoice
}

export interface Move {
  readonly takes: (note: PlacedNote, layer: NoteLayer) => boolean
  readonly to: (from: VoicePlace) => VoicePlace
}

export const placeOf = (sign: DraftSpan | DraftRest): VoicePlace => ({
  layer: sign.layer,
  voice: voiceOf(sign),
})

export const endPlaceOf = (span: DraftSpan): VoicePlace => ({
  layer: layerAcross(span.layer, endStaffOf(span)),
  voice: endVoiceOf(span),
})

export const samePlace = (a: VoicePlace, b: VoicePlace) =>
  a.layer === b.layer && a.voice === b.voice

export const endsElsewhere = (span: DraftSpan): boolean =>
  !samePlace(placeOf(span), endPlaceOf(span))

export function spanBetween(span: DraftSpan, start: VoicePlace, end: VoicePlace): DraftSpan | null {
  const own = spanIn(span, start)
  if (samePlace(start, end)) return own
  const endsOn = crossingTo(start.layer, end.layer)
  if (own.kind === 'hairpin' || (start.layer !== end.layer && !endsOn)) return null
  return {
    ...own,
    ...(endsOn ? { endsOn } : {}),
    ...(end.voice === start.voice ? {} : { endVoice: end.voice }),
  }
}

const under = (draft: Draft, span: DraftSpan): PlacedNote[] =>
  notesOf(draft, span.layer).filter(
    (n) =>
      voiceOf(n) === voiceOf(span) &&
      n.startTick >= span.from &&
      (span.kind !== 'hairpin' ? n.startTick <= span.to : n.startTick < span.to),
  )

export function carried(draft: Draft, span: DraftSpan, takes: Move['takes']): boolean {
  if (span.ossia || endsElsewhere(span)) return false
  const notes = under(draft, span)
  return notes.length > 0 && notes.every((n) => takes(n, span.layer))
}

export function spanIn(span: DraftSpan, { layer, voice }: VoicePlace): DraftSpan {
  if (span.kind !== 'hairpin') {
    const { voice: _was, endsOn: _staff, endVoice: _voice, ...rest } = span
    return { ...rest, layer, ...voiceField(voice) }
  }
  const { voice: _was, ...rest } = span
  return { ...rest, layer, ...voiceField(voice) }
}

export function restIn(marked: DraftRest, { layer, voice }: VoicePlace): DraftRest {
  const { voice: _was, ...rest } = marked
  return { ...rest, layer, ...voiceField(voice) }
}

const standing = (draft: Draft, { layer, voice }: VoicePlace, tick: Tick): PlacedNote[] =>
  notesOf(draft, layer).filter((n) => voiceOf(n) === voice && n.startTick === tick)

export const spansFollowing = (draft: Draft, { takes, to }: Move): DraftSpan[] =>
  draft.spans.flatMap((span) => {
    if (span.ossia || !endsElsewhere(span))
      return [carried(draft, span, takes) ? spanIn(span, to(placeOf(span))) : span]
    const moved = (place: VoicePlace, tick: Tick) =>
      standing(draft, place, tick).some((n) => takes(n, place.layer)) ? to(place) : place
    return (
      spanBetween(span, moved(placeOf(span), span.from), moved(endPlaceOf(span), span.to)) ?? []
    )
  })

export function voiceTaken(
  draft: Draft,
  span: DraftSpan,
  written: ReadonlyMap<PlacedNote, NoteVoice>,
): NoteVoice | null {
  if (!carried(draft, span, (n) => written.has(n))) return null
  const [voice, ...others] = new Set(under(draft, span).map((n) => written.get(n)))
  return voice === undefined || others.length > 0 ? null : voice
}

export const restsFollowing = (
  draft: Draft,
  inside: (tick: Tick) => boolean,
  to: Move['to'],
): DraftRest[] =>
  draft.rests.map((marked) => {
    if (!inside(marked.startTick)) return marked
    return restIn(marked, to(placeOf(marked)))
  })
