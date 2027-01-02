import { finestValue } from '@piano/music/notation'
import { barsOf } from '@/entities/piece'
import { removeTime } from './bars'
import { selectionSpan } from './caret-moves'
import { commit } from './history'
import { notesAt } from './notes'
import type { EditorState, TickSpan } from './state'

function timeSpan(state: EditorState): TickSpan | null {
  if (state.selection) {
    const span = selectionSpan(state.selection)
    return span.to > span.from ? span : null
  }
  if (state.layer === 'chords') return null
  const chord = notesAt(state.draft, state.layer, state.caret)
  if (chord.length === 0) return null
  return { from: state.caret, to: state.caret + Math.max(...chord.map((n) => n.durationTicks)) }
}

function leavesWholeValues({ draft }: EditorState, { from, to }: TickSpan): boolean {
  const finest = finestValue(draft.meter)
  return barsOf(draft).every(({ start, bar }) => {
    const cut = Math.min(to, start + bar.ticks) - Math.max(from, start)
    return cut <= 0 || cut % finest === 0
  })
}

export function whyKeepsTime(state: EditorState): 'chooseNote' | 'partOfTuplet' | null {
  const span = timeSpan(state)
  if (!span) return 'chooseNote'
  return leavesWholeValues(state, span) ? null : 'partOfTuplet'
}

export function timeRemoved(state: EditorState): EditorState {
  const span = timeSpan(state)
  if (!span || whyKeepsTime(state)) return state
  return commit(state, removeTime(state.draft, span), {
    caret: span.from,
    selection: null,
    chordNote: null,
    struck: null,
  })
}
