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

const under = (draft: Draft, span: DraftSpan): DraftNote[] =>
  notesOf(draft, span.layer).filter(
    (n) =>
      voiceOf(n) === voiceOf(span) &&
      n.startTick >= span.from &&
      (span.kind === 'slur' ? n.startTick <= span.to : n.startTick < span.to),
  )

export function carried(draft: Draft, span: DraftSpan, takes: Move['takes']): boolean {
  if (span.ossia) return false
  const notes = under(draft, span)
  return notes.length > 0 && notes.every((n) => takes(n, span.layer))
}

export function spanIn(span: DraftSpan, { layer, voice }: VoicePlace): DraftSpan {
  const { voice: _was, ...rest } = span
  return { ...rest, layer, ...voiceField(voice) }
}

export const spansFollowing = (draft: Draft, { takes, to }: Move): DraftSpan[] =>
  draft.spans.map((span) => (carried(draft, span, takes) ? spanIn(span, to(placeOf(span))) : span))

export function voiceTaken(
  draft: Draft,
  span: DraftSpan,
  written: ReadonlyMap<DraftNote, NoteVoice>,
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
    const { voice: _was, ...rest } = marked
    const { layer, voice } = to(placeOf(marked))
    return { ...rest, layer, ...voiceField(voice) }
  })
