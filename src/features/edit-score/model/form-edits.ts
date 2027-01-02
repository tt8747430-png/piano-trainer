import { equivalentChord, otherSpelling, voiceOf, type Chord, type ChordLook } from '@piano/music'
import {
  deleteBars,
  insertBar,
  insertBarBefore,
  joinBars,
  joinObstacle,
  unrollRepeats,
  emptyTrailingBars,
  splitBar,
  setBarLengths,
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
  type DraftSpan,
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
import { withSpans } from './spans'
import type { BarEdit, EditorState, InsertPlace, Selection } from './state'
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

export function barsResized(state: EditorState, units: number): EditorState {
  const range = chosenBars(state)
  const next = setBarLengths(state.draft, range, units)
  return commit(state, next, {
    selection: state.selection && barsChosen(next, range.from, range.to),
  })
}

export function barsRested(state: EditorState, layer: NoteLayer): EditorState {
  const { from, to } = chosenBars(state)
  const bars = barsOf(state.draft).slice(from, to + 1)
  const end = (bars.at(-1)?.start ?? 0) + (bars.at(-1)?.bar.ticks ?? 0)
  const inside = (span: DraftSpan) =>
    span.layer === layer &&
    !span.ossia &&
    voiceOf(span) === 1 &&
    span.from >= (bars[0]?.start ?? 0) &&
    span.to <= end
  const silent = bars.reduce(
    (rested, { start, bar }) => writeRest(rested, layer, start, bar.ticks).draft,
    state.draft,
  )
  const draft = withSpans(
    silent,
    silent.spans.filter((span) => !inside(span)),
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
    case 'insert':
      return barsInserted(state, 'after', 1)
    case 'insertBefore':
      return barsInserted(state, 'before', 1)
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

export function barsInserted(state: EditorState, place: InsertPlace, count: number): EditorState {
  const { draft } = state
  const range = chosenBars(state)
  const at = { start: 0, before: range.from, after: range.to + 1, end: barsOf(draft).length }[place]
  const pushes = place === 'start' || place === 'before'
  let next = pushes ? insertBarBefore(draft, at) : insertBar(draft, at - 1)
  for (let added = 1; added < count; added++) next = insertBar(next, at + added - 1)
  return commit(state, next, {
    caret: place === 'end' ? state.caret : startOf(next, at),
    selection: null,
  })
}

export function barsBy(state: EditorState, count: number): EditorState {
  if (count > 0) return barsInserted(state, 'after', count)
  const { draft } = state
  const range = chosenBars(state)
  const to = Math.min(barsOf(draft).length - 1, range.from - count - 1)
  const next = deleteBars(draft, { from: range.from, to })
  if (next === draft) return state
  return commit(state, next, {
    caret: startOf(next, Math.min(range.from, barsOf(next).length - 1)),
    selection: null,
  })
}
