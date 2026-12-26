import { isSpanKind } from '@/shared/lib/music'
import type { Draft, DraftSpan } from '@/entities/piece'
import { selectionSpan } from './caret-moves'
import {
  spanFlagged,
  spanFlagKind,
  spanStarting,
  spansOn,
  withSpanFlag,
  withSpans,
  type SpanFlag,
} from './spans'
import type { EditorState } from './state'

export function chosenSpans(state: EditorState): DraftSpan[] {
  const { mark } = state
  if (mark && isSpanKind(mark.kind)) {
    const span = spanStarting(state.draft, mark.layer, mark.kind, mark.tick, mark.to)
    return span ? [span] : []
  }
  if (state.layer === 'chords') return []
  const { from, to } = state.selection
    ? selectionSpan(state.selection)
    : { from: state.caret, to: state.caret + 1 }
  return spansOn(state.draft, state.layer).filter((span) => span.from >= from && span.from < to)
}

const flaggable = (state: EditorState, flag: SpanFlag) =>
  chosenSpans(state).filter((span) => span.kind === spanFlagKind(flag))

export const spanFlagApplies =
  (flag: SpanFlag) =>
  (state: EditorState): boolean =>
    flaggable(state, flag).length > 0

export const spanFlaggedAs =
  (flag: SpanFlag) =>
  (state: EditorState): boolean => {
    const own = flaggable(state, flag)
    return own.length > 0 && own.every((span) => spanFlagged(span, flag))
  }

export function spansFlagged(state: EditorState, flag: SpanFlag): Draft {
  const own = flaggable(state, flag)
  if (own.length === 0) return state.draft
  const on = !own.every((span) => spanFlagged(span, flag))
  return withSpans(
    state.draft,
    state.draft.spans.map((span) => (own.includes(span) ? withSpanFlag(span, flag, on) : span)),
  )
}
