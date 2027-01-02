import type { PlacedNote } from '@piano/music/arrangement'
import type { Tick } from '@piano/music'
import { oncePer } from '@/shared/lib'
import { itemAt } from './caret'
import { selectionSpan } from './caret-moves'
import { type Draft, type NoteLayer } from '@/entities/piece'
import {
  filteredNotes,
  closeGap,
  deleteNotes,
  fingeredNotes,
  isAt,
  notesOf,
  type Where,
} from './notes'
import { markAnchor, type MarkRef } from './mark-edits'
import { ratioAt } from './ratios'
import type { MarkChoice } from './marks'
import { insertReach, type EditorState, type TickSpan } from './state'
import { selectedStaves } from './chord-note'
import { valueOf, type ChosenValue } from './values'

export const somethingChosen = ({ mark, selection, chordNote, grace }: EditorState): boolean =>
  mark !== null || selection !== null || chordNote !== null || grace

export const chosenSpan = oncePer((state: EditorState): Where => {
  if (state.selection?.keep && state.layer !== 'chords')
    return filteredNotes(
      notesOf(state.draft, state.layer).filter(isAt(selectionSpan(state.selection))),
      state.selection.keep,
    )
  if (state.selection) return selectionSpan(state.selection)
  const at = noteTick(state)
  return state.chordNote === null ? at : { at, key: state.chordNote }
})

function noteTick(state: EditorState): Tick {
  const { layer, caret } = state
  const marked = state.draft.rests.some((rest) => rest.layer === layer && rest.startTick === caret)
  if (layer === 'chords' || marked || isEntering(state)) return caret
  const sounding = notesOf(state.draft, layer).filter(
    (n) => n.startTick <= caret && caret < n.startTick + n.durationTicks,
  )
  return sounding.length > 0 ? Math.max(...sounding.map((n) => n.startTick)) : caret
}

function isWritingInside({ draft, layer, caret, caretShown, selection }: EditorState): boolean {
  if (layer === 'chords' || !caretShown || selection) return false
  const notes = notesOf(draft, layer)
  return (
    notes.some((n) => n.startTick < caret && caret < n.startTick + n.durationTicks) &&
    !notes.some((n) => n.startTick === caret)
  )
}

export const beatSpan = (state: EditorState): Where =>
  isWritingInside(state) ? state.caret : chosenSpan(state)

export const chosenNotes = oncePer((state: EditorState): readonly PlacedNote[] =>
  state.layer === 'chords' ? [] : notesOf(state.draft, state.layer).filter(isAt(chosenSpan(state))),
)

export const chosenNotesAcross = oncePer((state: EditorState): readonly PlacedNote[] =>
  state.selection?.staffHead === undefined
    ? chosenNotes(state)
    : selectedStaves(state.draft, state.layer, state.selection).flatMap((layer) =>
        chosenNotes({ ...state, layer }),
      ),
)

export const heldNotes = (state: EditorState): readonly PlacedNote[] =>
  state.selection || state.grace || isEntering(state) ? [] : chosenNotes(state)

export function chosenTick(state: EditorState): Tick {
  if (!state.selection) return state.caret
  const notes = chosenNotes(state)
  return notes.length > 0
    ? Math.min(...notes.map((n) => n.startTick))
    : selectionSpan(state.selection).from
}

export function spellSpan(state: EditorState): Where {
  const span = chosenSpan(state)
  if (typeof span !== 'number' || state.layer === 'chords') return span
  const writing = isEntering(state)
  if (state.mark !== null || (!writing && chosenNotes(state).length > 0)) return span
  const before = notesOf(state.draft, state.layer).filter(
    (n) => n.startTick + n.durationTicks === state.caret,
  )
  if (before.length === 0) return writing ? { from: state.caret, to: state.caret } : span
  return Math.max(...before.map((n) => n.startTick))
}

export const spellNotes = oncePer((state: EditorState): readonly PlacedNote[] =>
  state.layer === 'chords' ? [] : notesOf(state.draft, state.layer).filter(isAt(spellSpan(state))),
)

const ON_THE_BEAT: ReadonlySet<MarkChoice['kind']> = new Set([
  'dynamic',
  'dynamicQualifier',
  'expression',
  'tempoQualifier',
])

export const markSpan = (state: EditorState, { kind }: Pick<MarkChoice, 'kind'>): Where =>
  kind === 'articulation' && isEntering(state)
    ? spellSpan(state)
    : ON_THE_BEAT.has(kind)
      ? beatSpan(state)
      : chosenSpan(state)

export const spellNotesAcross = oncePer((state: EditorState): readonly PlacedNote[] =>
  selectedStaves(state.draft, state.layer, state.selection).flatMap((layer) =>
    spellNotes({ ...state, layer }),
  ),
)

export const fingerPlace = ({
  caret,
  chordNote,
}: Pick<EditorState, 'caret' | 'chordNote'>): Where =>
  chordNote === null ? caret : { at: caret, key: chordNote }

export const fingeredAt = (
  state: Pick<EditorState, 'draft' | 'layer' | 'caret' | 'chordNote'>,
): PlacedNote[] =>
  state.layer === 'chords' ? [] : fingeredNotes(state.draft, state.layer, fingerPlace(state))

export function takenAway(state: EditorState, layer: NoteLayer, where: Tick | TickSpan): Draft {
  const { draft } = state
  if (!state.insert) return deleteNotes(draft, layer, where)
  return closeGap(
    draft,
    layer,
    typeof where === 'number' ? itemAt(draft, layer, where) : where,
    insertReach(state),
  )
}

export const isEntering = ({ caretShown, selection, enteringAt, layer, caret }: EditorState) =>
  caretShown && selection === null && enteringAt?.layer === layer && enteringAt.tick === caret

export const entering = (state: EditorState): EditorState => ({
  ...state,
  enteringAt: { layer: state.layer, tick: state.caret },
})

export function shownValue(state: EditorState): ChosenValue | null {
  if (isEntering(state)) return state.value
  const [first] = chosenNotes(state)
  if (!first || state.layer === 'chords') return state.value
  const within = ratioAt(state.draft, state.layer, first)
  return valueOf(first.durationTicks, state.draft.meter, within)
}

export const markAlone = (state: EditorState, mark: MarkRef): EditorState => ({
  ...state,
  mark,
  moreMarks: [],
  layer: mark.layer,
  caret: markAnchor(state.draft, mark),
})
