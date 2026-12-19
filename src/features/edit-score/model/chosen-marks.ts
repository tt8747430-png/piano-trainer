import type { NoteMarks } from '@/shared/lib/music'
import { chosenNotes } from './chosen'
import { notesOf } from './notes'
import type { EditorState } from './state'

export function chosenMarks(state: EditorState): NoteMarks | undefined {
  if (state.layer === 'chords') return undefined
  const chosen = chosenNotes(state)
  const at = chosen.length > 0 ? Math.min(...chosen.map((n) => n.startTick)) : state.caret
  return notesOf(state.draft, state.layer).find((n) => n.startTick === at)?.marks
}
