import { equivalentChord, otherSpelling, type Chord, type ChordLook } from '@piano/music'
import {
  deleteBars,
  insertBar,
  insertBarBefore,
  joinBars,
  joinObstacle,
  unrollRepeats,
  emptyTrailingBars,
  splitBar,
  toggleSystemBreak,
  removeSystemBreaks,
  resetSystems,
  intoOneSystem,
  type BarRange,
} from './bars'
import { snapToChord } from './caret'
import { selectionSpan, startOf } from './caret-moves'
import {
  type Draft,
  type NoteLayer,
  barAt,
  barsOf,
  chordPlacedAt,
  chordWrittenAt,
} from '@/entities/piece'
import { chordLookToggled, setChord } from './chords'
import { commit } from './history'
import { notesOf, writeRest } from './notes'
import { newSection } from './sections'
import type { BarEdit, EditorState, Selection } from './state'
import { barsSpan } from './timeline'
import type { SingleStaff } from '@piano/music/notation'

function selectedBars(draft: Draft, selection: Selection): BarRange {
  const { from, to } = selectionSpan(selection)
  return { from: barAt(draft, from).index, to: barAt(draft, Math.max(from, to - 1)).index }
}

export function barsChosen(draft: Draft, first: number, last: number): Selection {
  const span = barsSpan(draft, { from: first, to: last }) ?? { from: 0, to: 0 }
  return { anchor: span, head: span }
}

export function chosenBars(state: EditorState): BarRange {
  if (state.selection) return selectedBars(state.draft, state.selection)
  const { index } = barAt(state.draft, state.caret)
  return { from: index, to: index }
}

export function barsRested(state: EditorState, layer: NoteLayer): EditorState {
  const { from, to } = chosenBars(state)
  const bars = barsOf(state.draft).slice(from, to + 1)
  const draft = bars.reduce(
    (rested, { start, bar }) => writeRest(rested, layer, start, bar.ticks).draft,
    state.draft,
  )
  return commit(state, draft, {
    caret: bars[0]?.start ?? state.caret,
    selection: null,
    struck: null,
  })
}

export function restsInSomeBar(draft: Draft, staff: SingleStaff, { from, to }: BarRange): boolean {
  const notes = notesOf(draft, staff)
  const bars = barsOf(draft)
  return bars.slice(from, to + 1).some(({ index, start }) => {
    const end = bars[index + 1]?.start ?? Infinity
    return !notes.some((n) => n.startTick < end && n.startTick + n.durationTicks > start)
  })
}

export const systemBreaksScope = (state: EditorState): BarRange =>
  state.selection ? chosenBars(state) : { from: 0, to: barsOf(state.draft).length - 1 }

export function chordSet(state: EditorState, chord: Chord): EditorState {
  const caret = snapToChord(state.draft, state.caret)
  const bar = barAt(state.draft, caret)
  return commit(state, setChord(state.draft, bar.index, caret - bar.start, chord), {
    caret,
    struck: null,
  })
}

export const chordToRespell = (state: Pick<EditorState, 'draft' | 'layer' | 'caret'>) =>
  state.layer === 'chords'
    ? chordWrittenAt(state.draft, snapToChord(state.draft, state.caret))
    : undefined

export const chordToRename = (state: Pick<EditorState, 'draft' | 'layer' | 'caret'>) => {
  const chord = chordToRespell(state)
  return chord ? equivalentChord(chord) : undefined
}

export const chordToLook = (state: Pick<EditorState, 'draft' | 'layer' | 'caret'>) =>
  state.layer === 'chords'
    ? chordPlacedAt(state.draft, snapToChord(state.draft, state.caret))
    : undefined

export function chordLooked(state: EditorState, look: ChordLook): EditorState {
  const caret = snapToChord(state.draft, state.caret)
  const bar = barAt(state.draft, caret)
  const next = chordLookToggled(state.draft, bar.index, caret - bar.start, look)
  return next === state.draft ? state : commit(state, next, { caret, struck: null })
}

export function chordRenamed(state: EditorState): EditorState {
  const next = chordToRename(state)
  return next ? chordSet(state, next) : state
}

export function chordRespelt(state: EditorState): EditorState {
  const chord = chordToRespell(state)
  if (!chord) return state
  const { bass } = chord
  return chordSet(state, {
    ...chord,
    root: otherSpelling(chord.root),
    ...(bass ? { bass: bass.accidental === 0 ? bass : otherSpelling(bass) } : {}),
  })
}

export function barsEdited(state: EditorState, edit: BarEdit): EditorState {
  const { draft } = state
  const range = chosenBars(state)
  switch (edit) {
    case 'insert': {
      const next = insertBar(draft, range.to)
      return commit(state, next, { caret: startOf(next, range.to + 1), selection: null })
    }
    case 'insertBefore': {
      const next = insertBarBefore(draft, range.from)
      return commit(state, next, { caret: startOf(next, range.from), selection: null })
    }
    case 'delete': {
      const next = deleteBars(draft, range)
      return commit(state, next, { caret: startOf(next, range.from), selection: null })
    }
    case 'split':
      return commit(state, splitBar(draft, state.caret), { selection: null })
    case 'join': {
      if (joinObstacle(draft, range)) return state
      const next = joinBars(draft, range)
      return commit(state, next, { caret: startOf(next, range.from), selection: null })
    }
    case 'trimEnd': {
      const trailing = emptyTrailingBars(draft)
      if (!trailing) return state
      const next = deleteBars(draft, trailing)
      return commit(state, next, {
        caret: Math.min(state.caret, startOf(next, trailing.from - 1)),
        selection: null,
      })
    }
    case 'unroll':
      return commit(state, unrollRepeats(draft), { caret: 0, selection: null })
    case 'insertEnd': {
      const last = barsOf(draft).length - 1
      const next = insertBar(draft, last)
      return commit(state, next, { caret: startOf(next, last + 1), selection: null })
    }
    case 'systemBreak':
      return commit(state, toggleSystemBreak(draft, range.from), { selection: null })
    case 'oneSystem':
      return commit(state, intoOneSystem(draft, range), { selection: null })
    case 'removeSystemBreaks':
      return commit(state, removeSystemBreaks(draft, systemBreaksScope(state)), { selection: null })
    case 'resetSystems':
      return commit(state, resetSystems(draft, state.layoutRef))
    case 'newSection':
      return commit(state, newSection(draft, range.from), { selection: null })
  }
}

export const MOST_BARS = 500

export function barsCounted(state: EditorState, count: number): EditorState {
  const { draft } = state
  const total = barsOf(draft).length
  const wanted = Math.max(1, Math.min(MOST_BARS, Math.round(count)))
  if (wanted === total) return state
  let next = draft
  if (wanted > total) {
    for (let at = total; at < wanted; at++) next = insertBar(next, at - 1)
  } else next = deleteBars(draft, { from: wanted, to: total - 1 })
  const last = barsOf(next).at(-1)
  const caret = last && state.caret >= last.start + last.bar.ticks ? last.start : state.caret
  return commit(state, next, { caret, selection: null })
}

export function barsBy(state: EditorState, count: number): EditorState {
  const { draft } = state
  const range = chosenBars(state)
  if (count > 0) {
    let next = draft
    for (let added = 0; added < count; added++) next = insertBar(next, range.to + added)
    return commit(state, next, { caret: startOf(next, range.to + 1), selection: null })
  }
  const to = Math.min(barsOf(draft).length - 1, range.from - count - 1)
  const next = deleteBars(draft, { from: range.from, to })
  if (next === draft) return state
  return commit(state, next, {
    caret: startOf(next, Math.min(range.from, barsOf(next).length - 1)),
    selection: null,
  })
}
