import { voiceField, voiceOf, type NoteVoice, type Tick } from '@piano/music'
import type { Draft, DraftNote, DraftRest, DraftSpan, NoteLayer } from '@/entities/piece'
import { notesOf } from './notes'

interface VoicePlace {
  readonly layer: NoteLayer
  readonly voice: NoteVoice
}

export interface Move {
  readonly takes: (note: DraftNote, layer: NoteLayer) => boolean
  readonly to: (from: VoicePlace) => VoicePlace
}

const placeOf = (sign: DraftSpan | DraftRest): VoicePlace => ({
  layer: sign.layer,
  voice: voiceOf(sign),
})

export function spansFollowing(draft: Draft, { takes, to }: Move): DraftSpan[] {
  return draft.spans.map((span) => {
    if (span.ossia) return span
    const under = notesOf(draft, span.layer).filter(
      (n) =>
        voiceOf(n) === voiceOf(span) &&
        n.startTick >= span.from &&
        (span.kind === 'slur' ? n.startTick <= span.to : n.startTick < span.to),
    )
    if (under.length === 0 || !under.every((n) => takes(n, span.layer))) return span
    const { voice: _was, ...rest } = span
    const { layer, voice } = to(placeOf(span))
    return { ...rest, layer, ...voiceField(voice) }
  })
}

export const restsFollowing = (
  draft: Draft,
  inside: (tick: Tick) => boolean,
  to: Move['to'],
): DraftRest[] =>
  draft.rests.map((marked) => {
    if (!inside(marked.startTick)) return marked
    const { voice: _was, ...rest } = marked
    const { layer, voice } = to(placeOf(marked))
    return { ...rest, layer, ...voiceField(voice) }
  })
