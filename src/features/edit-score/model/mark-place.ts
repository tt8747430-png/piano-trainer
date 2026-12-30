import { barAt } from '@/entities/piece'
import { chosenNotes } from './chosen'
import { chosenRest, takesMark } from './mark-on'
import type { MarkChoice, RestSign } from './marks'
import { notesOf } from './notes'
import { selectionSpan } from './caret-moves'
import { type EditorAction, type EditorState } from './state'
import type { NoteMarks, Tick } from '@piano/music'

export function markTick(state: EditorState): Tick | null {
  if (state.layer === 'chords') return null
  if (state.selection) return chosenNotes(state).length > 0 ? state.caret : null
  const { caret } = state
  const notes = notesOf(state.draft, state.layer)
  if (notes.some((n) => n.startTick === caret)) return caret
  const sounding = notes.find((n) => n.startTick < caret && n.startTick + n.durationTicks > caret)
  if (sounding) return sounding.startTick
  const bar = barAt(state.draft, caret)
  const end = bar.start + bar.bar.ticks
  const next = notes
    .map((n) => n.startTick)
    .filter((at) => at > caret && at < end)
    .sort((a, b) => a - b)[0]
  return next ?? null
}

const REST_SIGNS = {
  dynamic: { kind: 'dynamic', dynamic: 'f' },
  holds: { kind: 'articulation', articulation: 'fermata' },
  techniques: { kind: 'expression', expression: 'dolce' },
  words: 'words',
} as const satisfies Readonly<Record<string, RestSign>>
export type RestField = keyof typeof REST_SIGNS

export const restForField = (state: EditorState, field: RestField) =>
  chosenRest(state, REST_SIGNS[field])

export const markFits = (state: EditorState, mark: MarkChoice): boolean =>
  takesMark(state, mark) || markTick(state) !== null

export const marksForField = (state: EditorState, field?: RestField): NoteMarks | undefined => {
  const rest = field && restForField(state, field)
  if (rest) return rest.marks
  const at = markTick(state)
  if (at === null || state.layer === 'chords') return undefined
  return notesOf(state.draft, state.layer).find((n) => n.startTick === at)?.marks
}

const WORD_ACTIONS: ReadonlySet<EditorAction['type']> = new Set([
  'text',
  'figures',
  'numeral',
  'nashville',
])

export function markPlaced(state: EditorState, action?: EditorAction): EditorAction | null {
  if (action?.type === 'mark' && takesMark(state, action.mark)) return null
  if (action && WORD_ACTIONS.has(action.type) && chosenRest(state, 'words')) return null
  const at = markTick(state)
  if (at === null || state.layer === 'chords' || at === state.caret) return null
  return { type: 'place', tick: at, layer: state.layer }
}

function lineSpanOf(state: EditorState): { readonly from: Tick; readonly to: Tick } {
  if (state.selection) return selectionSpan(state.selection)
  const bar = barAt(state.draft, state.caret)
  return { from: state.caret, to: bar.start + bar.bar.ticks }
}

export const lineFits = (state: EditorState): boolean =>
  (state.selection ? lineEnds(state) : markTick(state)) !== null

export function lineEnds(state: EditorState): { readonly first: Tick; readonly last: Tick } | null {
  if (state.layer === 'chords') return null
  const { from, to } = lineSpanOf(state)
  const notes = notesOf(state.draft, state.layer)
  const onsets = notes.map((n) => n.startTick).filter((at) => at >= from && at < to)
  if (onsets.length === 0) return null
  const first = Math.min(...onsets)
  const last = Math.max(...onsets)
  if (last > first) return { first, last }
  const next = notes.find((n) => n.startTick > first)?.startTick
  return { first, last: next ?? first }
}
