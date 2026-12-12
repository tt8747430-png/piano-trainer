import { chosenNotes, notesOf, type EditorState } from '@/features/edit-score'
import type { NoteMarks } from '@/shared/lib/music'

export function chosenMarks(state: EditorState): NoteMarks | undefined {
  if (state.layer === 'chords') return undefined
  const chosen = chosenNotes(state)
  const at = chosen.length > 0 ? Math.min(...chosen.map((n) => n.startTick)) : state.caret
  return notesOf(state.draft, state.layer).find((n) => n.startTick === at)?.marks
}

export const tempoMarkedAtCaret = (state: EditorState): number | undefined =>
  chosenMarks(state)?.tempo

export const tempoAtCaret = (state: EditorState): number =>
  tempoMarkedAtCaret(state) ?? state.draft.tempo
