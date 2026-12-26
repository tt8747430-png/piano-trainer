import { placed } from './caret-moves'
import type { Midi, Tick } from '@/shared/lib/music'
import { type Draft, type Layer, barAt } from '@/entities/piece'
import { draftChanges, type DraftChanges } from './moments'
import { notesAt } from './notes'
import type { CommandId } from './commands'
import { marksAt, sameMark } from './mark-edits'
import type { EditorState, Snapshot } from './state'

const HISTORY = 200

const snapshotOf = ({
  command,
  draft,
  caret,
  layer,
  selection,
  chordNote,
  grace,
}: Snapshot): Snapshot => ({
  command,
  draft,
  caret,
  layer,
  selection,
  chordNote,
  grace,
})

export function commit(
  state: EditorState,
  draft: Draft,
  patch: Partial<EditorState> = {},
  joins = false,
): EditorState {
  const next = { ...state, ...patch }
  if (draft === state.draft) return next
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

export function asOneStep(before: EditorState, after: EditorState): EditorState {
  if (after.draft === before.draft) return after
  return { ...after, past: [...before.past, snapshotOf(before)].slice(-HISTORY), future: [] }
}

const fromTheNotes = (state: EditorState, back: Snapshot): Partial<Snapshot> =>
  back.layer === 'chords' && state.layer !== 'chords'
    ? {
        layer: state.layer,
        caret: placed(back.draft, state.layer, state.caret),
        selection: null,
        chordNote: null,
      }
    : {}

function markInHand(state: EditorState, back: Snapshot): Partial<EditorState> {
  const { mark } = state
  if (mark === null) return {}
  const here = marksAt(back.draft, mark.layer, mark.tick).filter((each) => each.kind === mark.kind)
  const stands = here.find((each) => sameMark(each, mark)) ?? here[0]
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

function markedBars(before: Draft, after: Draft): number[] {
  const layers = (draft: Draft) => [
    draft.hands.rh,
    draft.hands.lh,
    ...draft.staves.map((s) => s.notes),
  ]
  const was = layers(before)
  const ticks = new Set<Tick>()
  layers(after).forEach((notes, place) => {
    const old = new Set((was[place] ?? []).map((n) => JSON.stringify(n)))
    for (const n of notes) if (!old.has(JSON.stringify(n))) ticks.add(n.startTick)
  })
  return [...new Set([...ticks].map((tick) => barAt(after, tick).index))].sort((a, b) => a - b)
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
      const after = next.draft
      const changes = draftChanges(snapshot.draft, after)
      const bars = changes.bars.length > 0 ? changes.bars : markedBars(snapshot.draft, after)
      return { ...changes, bars, steps: past.length - at, command: next.command }
    })
    .reverse()
}

export function undoneTo(state: EditorState, steps: number): EditorState {
  let next = state
  for (let step = 0; step < steps; step += 1) next = undone(next, 'undo')
  return next
}
