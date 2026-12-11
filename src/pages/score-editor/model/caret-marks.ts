import { notesOf, type EditorState } from '@/features/score-editor'
import type { NoteMarks } from '@/shared/lib/music'

export const caretMarks = (state: EditorState): NoteMarks | undefined =>
  state.layer === 'chords'
    ? undefined
    : notesOf(state.draft, state.layer).find((n) => n.startTick === state.caret)?.marks

export const tempoMarkedAtCaret = (state: EditorState): number | undefined =>
  caretMarks(state)?.tempo

export const tempoAtCaret = (state: EditorState): number =>
  tempoMarkedAtCaret(state) ?? state.draft.tempo
