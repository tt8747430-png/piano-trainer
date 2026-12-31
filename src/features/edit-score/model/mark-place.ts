import { barAt } from '@/entities/piece'
import { chosenNotes } from './chosen'
import { chosenRest, takesMark } from './mark-on'
import type { MarkChoice, RestSign } from './marks'
import { notesOf } from './notes'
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
  if (action?.type === 'dynamics' && restForField(state, 'dynamic')) return null
  if (action && WORD_ACTIONS.has(action.type) && chosenRest(state, 'words')) return null
  const at = markTick(state)
  if (at === null || state.layer === 'chords' || at === state.caret) return null
  return { type: 'place', tick: at, layer: state.layer }
}
