import { sameValue } from '@/shared/lib'
import { placed } from './caret-moves'
import type { Midi, Tick } from '@piano/music'
import { hasStaff, type Draft, type Layer } from '@/entities/piece'
import { draftChanges, type DraftChanges } from './moments'
import { notesAt, restsBesideNotes } from './notes'
import type { CommandId } from './commands'
import { placesOfMarksLeft } from './layout-places'
import { marksAt, sameMark } from './mark-edits'
import type { EditorState, Snapshot } from './state'

const HISTORY = 200

const snapshotOf = ({
  command,
  draft,
  caret,
  layer,
  selection,
  mark,
  chordNote,
  grace,
}: Snapshot): Snapshot => ({
  command,
  draft,
  caret,
  layer,
  selection,
  mark,
  chordNote,
  grace,
})

export function commit(
  state: EditorState,
  edited: Draft,
  patch: Partial<EditorState> = {},
  joins = false,
): EditorState {
  const next = { ...state, ...patch }
  if (sameValue(edited, state.draft)) return { ...next, draft: state.draft }
  const draft = placesOfMarksLeft(state.draft, restsBesideNotes(edited))
  if (sameValue(draft, state.draft)) return { ...next, draft: state.draft }
  const caret = placed(draft, next.layer, next.caret)
  return {
    ...next,
    command: null,
    draft,
    caret,
    chordNote: stillChosen(draft, next.layer, caret, next.chordNote),
    selection: 'selection' in patch ? (patch.selection ?? null) : null,
    past: joins ? state.past : [...state.past, snapshotOf(state)].slice(-HISTORY),
    future: [],
  }
}

export function asOneStep(before: EditorState, after: EditorState, joins = false): EditorState {
  if (sameValue(after.draft, before.draft))
    return { ...after, draft: before.draft, past: before.past, future: before.future }
  return {
    ...after,
    past: joins ? before.past : [...before.past, snapshotOf(before)].slice(-HISTORY),
    future: [],
  }
}

const fromTheNotes = (state: EditorState, back: Snapshot): Partial<Snapshot> =>
  back.layer === 'chords' && state.layer !== 'chords' && hasStaff(back.draft, state.layer)
    ? {
        layer: state.layer,
        caret: placed(back.draft, state.layer, state.caret),
        selection: null,
        chordNote: null,
      }
    : {}

function markInHand(state: EditorState, back: Snapshot): Partial<EditorState> {
  const { mark } = state
  if (mark === null) return { mark }
  const sought = back.mark?.kind === mark.kind ? [mark, back.mark] : [mark]
  const found = sought.map((each) => ({
    each,
    here: marksAt(back.draft, each.layer, each.tick).filter(({ kind }) => kind === mark.kind),
  }))
  const stands =
    found.flatMap(({ each, here }) => here.filter((one) => sameMark(one, each)))[0] ??
    found.flatMap(({ here }) => here)[0]
  return stands ? { mark: { ...mark, ...stands }, selection: null } : { mark: null, moreMarks: [] }
}

export const dragBase = (state: EditorState, joins: boolean): Draft =>
  joins ? (state.past.at(-1)?.draft ?? state.draft) : state.draft

export function undone(state: EditorState, direction: 'undo' | 'redo'): EditorState {
  const from = direction === 'undo' ? state.past : state.future
  const back = from.at(direction === 'undo' ? -1 : 0)
  if (!back) return state
  const now = snapshotOf(state)
  return {
    ...state,
    ...back,
    ...fromTheNotes(state, back),
    ...markInHand(state, back),
    past: direction === 'undo' ? state.past.slice(0, -1) : [...state.past, now],
    future: direction === 'undo' ? [now, ...state.future] : state.future.slice(1),
    struck: null,
  }
}

function stillChosen(draft: Draft, layer: Layer, caret: Tick, key: Midi | null): Midi | null {
  if (key === null || layer === 'chords') return null
  const chord = notesAt(draft, layer, caret)
  return chord.length > 1 && chord.some((n) => n.midi === key) ? key : null
}

export interface UndoStep extends DraftChanges {
  readonly steps: number
  readonly command: CommandId | null
}

export function undoSteps(
  state: Pick<EditorState, 'past' | 'draft' | 'command'>,
  most: number,
): UndoStep[] {
  const { past } = state
  return past
    .slice(-most)
    .map((snapshot, index, shown) => {
      const at = past.length - shown.length + index
      const next = past[at + 1] ?? state
      return {
        ...draftChanges(snapshot.draft, next.draft),
        steps: past.length - at,
        command: next.command,
      }
    })
    .reverse()
}

export function undoneTo(state: EditorState, steps: number): EditorState {
  let next = state
  for (let step = 0; step < steps; step += 1) next = undone(next, 'undo')
  return next
}
