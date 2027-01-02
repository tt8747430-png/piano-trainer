import { isSpanKind } from '@piano/music'
import type { Draft, DraftSpan } from '@/entities/piece'
import { selectionSpan } from './caret-moves'
import { selectedStaves } from './chord-note'
import { isEntering, spellNotes } from './chosen'
import {
  spanFlagged,
  spanStarting,
  spansOn,
  withSpanFlag,
  withSpans,
  takesFlag,
  type SpanFlag,
} from './spans'
import type { EditorState } from './state'

export function chosenSpans(state: EditorState): DraftSpan[] {
  const { mark } = state
  if (mark) {
    const span = isSpanKind(mark.kind)
      ? spanStarting(state.draft, mark.layer, mark.kind, mark.tick, mark.to)
      : undefined
    return span ? [span] : []
  }
  const { draft, layer, selection } = state
  if (layer === 'chords') return []
  if (selection) {
    const { from, to } = selectionSpan(selection)
    return selectedStaves(draft, layer, selection)
      .flatMap((staff) => spansOn(draft, staff))
      .filter((span) => span.from >= from && span.from < to)
  }
  const starts = new Set(spellNotes(state).map((note) => note.startTick))
  if (!isEntering(state)) starts.add(state.caret)
  return spansOn(draft, layer).filter((span) => starts.has(span.from))
}

const flaggable = (state: EditorState, flag: SpanFlag) =>
  chosenSpans(state).filter((span) => takesFlag(span, flag))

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
