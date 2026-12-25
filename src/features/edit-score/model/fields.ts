import { fingeredAt } from './chosen'
import { caretLine, singsHere, sungFrom } from './lyrics'
import { markTick } from './mark-place'
import { notesOf } from './notes'
import type { EditorState } from './state'

export type FieldKind =
  | 'chord'
  | 'lyrics'
  | 'fingering'
  | 'text'
  | 'figures'
  | 'dynamic'
  | 'tempo'
  | 'key'
  | 'time'
  | 'section'
  | 'interval'
  | 'moveBy'
  | 'bars'
  | 'holds'
  | 'clef'
  | 'repeats'
  | 'ornaments'
  | 'techniques'
  | 'tuplet'

type FieldReason = 'noNotes' | 'staff' | 'chooseNote'

export function fieldClosedBy(kind: FieldKind, state: EditorState): FieldReason | null {
  const { draft, layer, caret } = state
  switch (kind) {
    case 'lyrics':
      if (!singsHere(draft, layer)) return 'staff'
      return sungFrom(draft, caret, caretLine(draft, layer, state.voice)) === null
        ? 'noNotes'
        : null
    case 'fingering':
      if (layer === 'chords') return 'staff'
      return fingeredAt(state).length > 0 ? null : 'chooseNote'
    case 'chord':
    case 'tempo':
    case 'key':
    case 'time':
    case 'section':
    case 'bars':
    case 'repeats':
      return null
    case 'clef':
    case 'tuplet':
      return layer === 'chords' ? 'staff' : null
    case 'text':
    case 'figures':
    case 'dynamic':
    case 'holds':
    case 'ornaments':
    case 'techniques':
      if (layer === 'chords') return 'staff'
      return markTick(state) === null ? 'chooseNote' : null
    case 'interval':
    case 'moveBy':
      if (layer === 'chords') return 'staff'
      return notesOf(draft, layer).some((n) => n.startTick === caret) ? null : 'chooseNote'
  }
}
