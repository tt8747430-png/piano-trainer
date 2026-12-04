import { notesAt, type EditorAction, type EditorState } from '@/features/score-editor'
import type { Midi } from '@/shared/lib/music'

const PITCH_EDITS = new Set<EditorAction['type']>(['step', 'shift', 'accidental', 'chordNote'])

export function heardEdit(
  action: EditorAction,
  before: EditorState,
  after: EditorState,
): readonly Midi[] {
  const placed = action.type === 'place' && !action.extend
  if (!placed && !PITCH_EDITS.has(action.type)) return []
  if (after.draft === before.draft && !placed && action.type !== 'chordNote') return []
  if (after.layer === 'chords' || after.grace) return []
  if (after.chordNote !== null) return [after.chordNote]
  return notesAt(after.draft, after.layer, after.caret).map((n) => n.midi)
}
