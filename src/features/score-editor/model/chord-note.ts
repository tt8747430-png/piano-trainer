import { placed } from './caret-moves'
import type { Layer } from './draft'
import { notesAt } from './notes'
import { shownRows } from './rows'
import type { EditorState } from './state'

export function staffNear(layer: Layer, direction: -1 | 1, rows: readonly Layer[]): Layer {
  const at = rows.indexOf(layer)
  return rows[Math.max(0, Math.min(rows.length - 1, at + direction))] ?? layer
}

export function chordNoteStep(state: EditorState, direction: -1 | 1): EditorState {
  const { draft, layer, caret, chordNote } = state
  const keys =
    layer === 'chords'
      ? []
      : notesAt(draft, layer, caret)
          .map((n) => n.midi)
          .sort((a, b) => a - b)
  if (keys.length > 1) {
    const at = chordNote === null ? -1 : keys.indexOf(chordNote)
    const next = at < 0 ? (direction > 0 ? keys.length - 1 : 0) : direction > 0 ? at + 1 : at - 1
    const key = keys[next]
    if (key !== undefined) return { ...state, chordNote: key, selection: null, struck: null }
  }
  const row = staffNear(layer, direction > 0 ? -1 : 1, shownRows(draft))
  if (row === layer) return chordNote === null ? state : { ...state, chordNote: null }
  return {
    ...state,
    layer: row,
    caret: placed(draft, row, caret),
    chordNote: null,
    selection: null,
    struck: null,
  }
}
