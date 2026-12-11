import type { ScoreViewSettings } from '@/entities/settings'
import {
  fingeredAt,
  isHandLayer,
  notesOf,
  singsHere,
  sungFrom,
  type EditorState,
} from '@/features/score-editor'
import type { SheetField } from '@/widgets/score-sheet'
import { markTick } from './mark-place'

type FieldReason =
  | 'chordsHidden'
  | 'lyricsHidden'
  | 'fingersHidden'
  | 'lyricsOn.staff'
  | 'lyricsOn.rh'
  | 'noNotes'
  | 'hand'
  | 'staff'
  | 'chooseNote'

export type FieldsShown = Pick<ScoreViewSettings, 'chordNames' | 'lyrics'> & {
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
      return shown.chordNames ? null : 'chordsHidden'
    case 'lyrics':
      if (!shown.lyrics) return 'lyricsHidden'
      if (!singsHere(draft, layer))
        return draft.lyricsOn === 'rh' ? 'lyricsOn.rh' : 'lyricsOn.staff'
      return sungFrom(draft, caret) === null ? 'noNotes' : null
    case 'fingering':
      if (!shown.fingers) return 'fingersHidden'
      if (!isHandLayer(layer)) return 'hand'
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
