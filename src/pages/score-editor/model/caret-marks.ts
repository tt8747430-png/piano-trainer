import {
  chosenNotes,
  chosenTick,
  notesOf,
  tempoChangeAt,
  type EditorState,
} from '@/features/edit-score'
import type { NoteMarks, Tick } from '@/shared/lib/music'

export function chosenMarks(state: EditorState): NoteMarks | undefined {
  if (state.layer === 'chords') return undefined
  const chosen = chosenNotes(state)
  const at = chosen.length > 0 ? Math.min(...chosen.map((n) => n.startTick)) : state.caret
  return notesOf(state.draft, state.layer).find((n) => n.startTick === at)?.marks
}

export const tempoMarkedAt = (state: EditorState, at?: Tick): number | undefined =>
  tempoChangeAt(state.draft, at ?? chosenTick(state))?.tempo

export const tempoAtCaret = (state: EditorState): number =>
  tempoMarkedAt(state) ?? state.draft.tempo
