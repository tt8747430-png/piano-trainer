import { removeTime } from './bars'
import { selectionSpan } from './caret-moves'
import { commit } from './history'
import { notesAt } from './notes'
import type { EditorState, TickSpan } from './state'

export function timeSpan(state: EditorState): TickSpan | null {
  if (state.selection) {
    const span = selectionSpan(state.selection)
    return span.to > span.from ? span : null
  }
  if (state.layer === 'chords') return null
  const chord = notesAt(state.draft, state.layer, state.caret)
  if (chord.length === 0) return null
  return { from: state.caret, to: state.caret + Math.max(...chord.map((n) => n.durationTicks)) }
}

export const canRemoveTime = (state: EditorState): boolean => timeSpan(state) !== null

export function timeRemoved(state: EditorState): EditorState {
  const span = timeSpan(state)
  if (!span) return state
  return commit(state, removeTime(state.draft, span), {
    caret: span.from,
    selection: null,
    chordNote: null,
    struck: null,
  })
}
