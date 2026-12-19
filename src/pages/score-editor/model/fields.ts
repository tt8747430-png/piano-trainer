import type { ScoreViewSettings } from '@/entities/settings'
import {
  caretLine,
  fingeredAt,
  notesOf,
  singsHere,
  sungFrom,
  type EditorState,
  markTick,
} from '@/features/edit-score'
import type { SheetField } from '@/widgets/score-view'

type FieldReason =
  'chordsHidden' | 'lyricsHidden' | 'fingersHidden' | 'noNotes' | 'staff' | 'chooseNote'

export interface FieldsShown extends Pick<ScoreViewSettings, 'chordSymbols' | 'lyrics'> {
  readonly fingers: boolean
}

export function fieldClosedBy(
  kind: SheetField['kind'],
  state: EditorState,
  shown: FieldsShown,
): FieldReason | null {
  const { draft, layer, caret } = state
  switch (kind) {
    case 'chord':
      return shown.chordSymbols ? null : 'chordsHidden'
    case 'lyrics':
      if (!shown.lyrics) return 'lyricsHidden'
      if (!singsHere(draft, layer)) return 'staff'
      return sungFrom(draft, caret, caretLine(draft, layer, state.voice)) === null
        ? 'noNotes'
        : null
    case 'fingering':
      if (!shown.fingers) return 'fingersHidden'
      if (layer === 'chords') return 'staff'
      return fingeredAt(state).length > 0 ? null : 'chooseNote'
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

export const fieldOf = (kind: SheetField['kind']): SheetField =>
  kind === 'lyrics' ? { kind, verse: 0 } : { kind }
