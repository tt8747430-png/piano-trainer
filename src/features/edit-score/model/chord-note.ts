import { NOTE_VOICES, voiceOf, type NoteVoice } from '@piano/music'
import { itemAt } from './caret'
import { placed, selectionSpan } from './caret-moves'
import { type Layer, type NoteLayer, type Draft } from '@/entities/piece'
import { marksAt, sameMark } from './mark-edits'
import { notesAt, notesOf } from './notes'
import { rowsIn, shownRows, type Stretch } from './rows'
import type { EditorState, Selection } from './state'

function staffNear(layer: Layer, direction: -1 | 1, rows: readonly Layer[]): Layer {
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
  const row = staffNear(layer, direction > 0 ? -1 : 1, rowsIn(draft, caret))
  if (row === layer) return state
  return {
    ...state,
    layer: row,
    slashInput: false,
    caret: placed(draft, row, caret),
    chordNote: null,
    mark: null,
    moreMarks: [],
    selection: null,
    struck: null,
  }
}

export const noteRows = (draft: Draft, where?: Stretch): NoteLayer[] =>
  (where === undefined ? shownRows(draft) : rowsIn(draft, where)).filter(
    (row): row is NoteLayer => row !== 'chords',
  )

export function stavesBetween(
  draft: Draft,
  layer: NoteLayer,
  other: NoteLayer,
  where: Stretch,
): readonly NoteLayer[] {
  const rows = noteRows(draft, where)
  const from = rows.indexOf(layer)
  const to = rows.indexOf(other)
  if (from < 0 || to < 0) return [layer]
  return rows.slice(Math.min(from, to), Math.max(from, to) + 1)
}

export function selectedStaves(
  draft: Draft,
  layer: Layer,
  selection: Selection | null,
): readonly NoteLayer[] {
  if (layer === 'chords') return []
  return selection?.staffHead === undefined
    ? [layer]
    : stavesBetween(draft, layer, selection.staffHead, selectionSpan(selection))
}

export function reachStaff(state: EditorState, direction: -1 | 1, far: boolean): EditorState {
  const { draft, layer } = state
  if (layer === 'chords') return state
  const here = itemAt(draft, layer, state.caret)
  const selection = state.selection ?? { anchor: here, head: here }
  const rows = noteRows(draft, selectionSpan(selection))
  const at = rows.indexOf(selection.staffHead ?? layer)
  const next = far
    ? direction > 0
      ? rows[0]
      : rows.at(-1)
    : rows[Math.max(0, Math.min(rows.length - 1, at - direction))]
  if (next === undefined) return state
  const { staffHead: _was, ...rest } = selection
  return { ...state, selection: next === layer ? rest : { ...rest, staffHead: next } }
}

export function spanStaves(state: EditorState, to: NoteLayer): EditorState {
  const { draft, layer, selection } = state
  if (!selection || layer === 'chords' || !noteRows(draft).includes(to)) return state
  const { staffHead: _was, ...rest } = selection
  return { ...state, selection: to === layer ? rest : { ...rest, staffHead: to } }
}

function voiceAt(state: EditorState, to: NoteVoice, direction: -1 | 1): EditorState | null {
  const { draft, layer, caret } = state
  if (layer === 'chords') return null
  const own = notesOf(draft, layer).filter((n) => voiceOf(n) === to)
  const sounding = own.filter((n) => n.startTick <= caret && caret < n.startTick + n.durationTicks)
  const before = own.filter((n) => n.startTick <= caret).map((n) => n.startTick)
  const at = sounding[0]?.startTick ?? (before.length > 0 ? Math.max(...before) : undefined)
  if (at === undefined) return null
  const keys = own
    .filter((n) => n.startTick === at)
    .map((n) => n.midi)
    .sort((a, b) => a - b)
  return {
    ...state,
    voice: to,
    slashInput: false,
    caret: at,
    chordNote: keys.length > 1 ? ((direction > 0 ? keys[0] : keys.at(-1)) ?? null) : null,
    mark: null,
    moreMarks: [],
    selection: null,
    struck: null,
  }
}

export function voiceStep(state: EditorState, direction: -1 | 1): EditorState {
  const { voice } = state
  const toward = NOTE_VOICES.filter((v) => (direction > 0 ? v < voice : v > voice))
  for (const to of direction > 0 ? toward.toReversed() : toward) {
    const stepped = voiceAt(state, to, direction)
    if (stepped) return stepped
  }
  return state
}
