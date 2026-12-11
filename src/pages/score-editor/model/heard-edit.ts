import { notesAt, notesOf, type EditorAction, type EditorState } from '@/features/score-editor'
import type { Midi } from '@/shared/lib/music'
import { dynamicLevel } from '@/shared/lib/schedule'

const PITCH_EDITS = new Set<EditorAction['type']>(['step', 'shift', 'accidental', 'chordNote'])

export function heardEdit(
  action: EditorAction,
  before: EditorState,
  after: EditorState,
  wholeChord = false,
): readonly Midi[] {
  const placed = action.type === 'place' && !action.extend
  if (!placed && !PITCH_EDITS.has(action.type)) return []
  if (after.draft === before.draft && !placed && action.type !== 'chordNote') return []
  if (after.layer === 'chords' || after.grace) return []
  if (after.chordNote !== null && !wholeChord) return [after.chordNote]
  return notesAt(after.draft, after.layer, after.caret).map((n) => n.midi)
}

export function heardLevel({ draft, layer, caret }: EditorState): number {
  if (layer === 'chords') return 1
  let level = 1
  let at = -1
  for (const n of notesOf(draft, layer))
    if (n.marks?.dynamic && n.startTick <= caret && n.startTick >= at) {
      level = dynamicLevel(n.marks.dynamic)
      at = n.startTick
    }
  const own = notesAt(draft, layer, caret).find((n) => n.marks?.level)?.marks?.level
  return own ? (level * own) / 100 : level
}
