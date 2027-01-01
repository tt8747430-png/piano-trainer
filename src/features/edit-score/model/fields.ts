import { chosenNotes, fingeredAt, spellNotes } from './chosen'
import { caretLine, singsHere, sungFrom } from './lyrics'
import { chosenLine } from './line-words'
import { markTick, restForField } from './mark-place'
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
  | 'lineWords'

type FieldReason = 'noNotes' | 'staff' | 'chooseNote' | 'chooseDrawnLine'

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
    case 'dynamic':
    case 'holds':
    case 'techniques':
      if (layer === 'chords') return 'staff'
      return restForField(state, kind) || markTick(state) !== null ? null : 'chooseNote'
    case 'text':
    case 'figures':
      if (layer === 'chords') return 'staff'
      return restForField(state, 'words') || markTick(state) !== null ? null : 'chooseNote'
    case 'ornaments':
      if (layer === 'chords') return 'staff'
      return markTick(state) === null ? 'chooseNote' : null
    case 'lineWords':
      return chosenLine(state) ? null : 'chooseDrawnLine'
    case 'moveBy':
      if (layer === 'chords') return 'staff'
      return chosenNotes(state).length > 0 ? null : 'chooseNote'
    case 'interval':
      if (layer === 'chords') return 'staff'
      return spellNotes(state).length > 0 ? null : 'chooseNote'
  }
}
