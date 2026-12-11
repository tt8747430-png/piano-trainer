import { NOTE_VOICES, voiceOf, type NoteVoice } from '@/shared/lib/music'
import { placed } from './caret-moves'
import { isHandLayer, type Layer } from './draft'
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
    slashInput: false,
    caret: placed(draft, row, caret),
    chordNote: null,
    mark: null,
    moreMarks: [],
    selection: null,
    struck: null,
  }
}

function voiceAt(state: EditorState, to: NoteVoice, direction: -1 | 1): EditorState | null {
  const { draft, layer, caret } = state
  if (!isHandLayer(layer)) return null
  const own = draft.hands[layer].filter((n) => voiceOf(n) === to)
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
