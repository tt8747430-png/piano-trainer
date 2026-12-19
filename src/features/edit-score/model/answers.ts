import { spellNotesAcross } from './chosen'
import { chordToLook } from './form-edits'
import { isMarkIn, markFlaggable } from './mark-edits'
import type { EditorState } from './state'

export interface MarkSetState {
  readonly can: boolean
  readonly on: boolean
}

export function answerState(state: EditorState): MarkSetState {
  if (state.mark !== null)
    return {
      can: markFlaggable(state.mark),
      on: isMarkIn(state.draft, state.mark, 'answers'),
    }
  if (state.layer === 'chords') {
    const chord = chordToLook(state)
    return { can: chord !== undefined, on: chord?.look === 'answer' }
  }
  const notes = spellNotesAcross(state)
  return {
    can: notes.length > 0,
    on: notes.length > 0 && notes.every((n) => (n.marks?.answers ?? []).includes('notes')),
  }
}
