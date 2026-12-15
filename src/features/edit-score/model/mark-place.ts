import { barAt } from './timeline'
import { chosenNotes } from './chosen'
import { notesOf } from './notes'
import { selectionSpan } from './caret-moves'
import { type EditorAction, type EditorState } from './state'
import type { NoteMarks, Tick } from '@/shared/lib/music'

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

export const marksForField = (state: EditorState): NoteMarks | undefined => {
  const at = markTick(state)
  if (at === null || state.layer === 'chords') return undefined
  return notesOf(state.draft, state.layer).find((n) => n.startTick === at)?.marks
}

export function markPlaced(state: EditorState): EditorAction | null {
  const at = markTick(state)
  if (at === null || state.layer === 'chords' || at === state.caret) return null
  return { type: 'place', tick: at, layer: state.layer }
}

export function lineSpanOf(state: EditorState): { readonly from: Tick; readonly to: Tick } {
  if (state.selection) return selectionSpan(state.selection)
  const bar = barAt(state.draft, state.caret)
  return { from: state.caret, to: bar.start + bar.bar.ticks }
}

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
