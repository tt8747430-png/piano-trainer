import { placed } from './caret-moves'
import type { Layer } from './draft'
import { marksAt, sameMark } from './mark-edits'
import { notesAt } from './notes'
import { shownRows } from './rows'
import type { EditorState } from './state'

export function staffNear(layer: Layer, direction: -1 | 1, rows: readonly Layer[]): Layer {
  const at = rows.indexOf(layer)
  return rows[Math.max(0, Math.min(rows.length - 1, at + direction))] ?? layer
}

export function chordNoteStep(state: EditorState, direction: -1 | 1): EditorState {
  const { draft, layer, caret, chordNote, mark } = state
  if (layer === 'chords') return state
  const keys = notesAt(draft, layer, caret)
    .map((n) => n.midi)
    .sort((a, b) => a - b)
  const marks = marksAt(draft, layer, caret)
  if (mark) {
    const at = marks.findIndex((each) => sameMark(each, mark))
    const next = at < 0 ? undefined : marks[at + direction]
    if (next) return { ...state, mark: next, moreMarks: [] }
    if (direction > 0) return state
    return {
      ...state,
      mark: null,
      moreMarks: [],
      chordNote: keys.length > 1 ? (keys.at(-1) ?? null) : null,
    }
  }
  if (keys.length > 1) {
    const at = chordNote === null ? -1 : keys.indexOf(chordNote)
    const next = at < 0 ? (direction > 0 ? keys.length - 1 : 0) : direction > 0 ? at + 1 : at - 1
    const key = keys[next]
    if (key !== undefined) return { ...state, chordNote: key, selection: null, struck: null }
  }
  const first = marks[0]
  if (direction > 0 && first)
    return { ...state, mark: first, moreMarks: [], chordNote: null, selection: null, struck: null }
  return state
}

export function staffStep(state: EditorState, direction: -1 | 1): EditorState {
  const { draft, layer, caret } = state
  const row = staffNear(layer, direction > 0 ? -1 : 1, shownRows(draft))
  if (row === layer) return state
  return {
    ...state,
    layer: row,
    caret: placed(draft, row, caret),
    chordNote: null,
    mark: null,
    moreMarks: [],
    selection: null,
    struck: null,
  }
}
