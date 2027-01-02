import { NOTE_VOICES, type Expression, type NoteMarks } from '@piano/music'
import { beatSpan, chosenSpan, markSpan } from './chosen'
import { chosenMarks } from './chosen-marks'
import { selectedStaves } from './chord-note'
import { isAt, notesOf } from './notes'
import {
  chordsHave,
  hasMark,
  hasPedal,
  hasPedalLevel,
  markTargets,
  restTaking,
  type MarkChoice,
  type RestSign,
} from './marks'
import type { EditorState } from './state'
import { marksOneVoice, voicesAlone, voicesReached } from './voices'

const voicesMarked = (state: EditorState, mark: Pick<MarkChoice, 'kind'>) =>
  state.selection ? voicesReached(state, marksOneVoice(mark) ? 'one' : 'each') : NOTE_VOICES

const notesHere = (state: EditorState, mark: Pick<MarkChoice, 'kind'>) =>
  state.layer === 'chords'
    ? []
    : markTargets(
        notesOf(voicesAlone(state, voicesMarked(state, mark)).draft, state.layer),
        markSpan(state, mark),
        mark,
      ).targets

const onEachStaff = (state: EditorState): readonly EditorState[] =>
  state.selection?.staffHead === undefined
    ? [state]
    : selectedStaves(state.draft, state.layer, state.selection).map((layer) => ({
        ...state,
        layer,
      }))

export const notesMarked = (state: EditorState, mark: Pick<MarkChoice, 'kind'>) =>
  onEachStaff(state).flatMap((each) => notesHere(each, mark))

export function markOn(state: EditorState, mark: MarkChoice): boolean {
  const staves = onEachStaff(state).filter((each) => takenHere(each, mark))
  return staves.length > 0 && staves.every((each) => onHere(each, mark))
}

function onHere(state: EditorState, mark: MarkChoice): boolean {
  const notes = notesHere(state, mark)
  if (mark.kind === 'pedal')
    return mark.level === undefined
      ? hasPedal(state.draft, notes, mark.pedal, mark.side)
      : hasPedalLevel(state.draft, notes, mark.level)
  if (notes.length === 0) return hasMark(chosenRest(state, mark)?.marks, mark)
  return chordsHave(notes, mark)
}

export function chosenRest(state: EditorState, mark: RestSign) {
  const { draft, layer, voice } = state
  if (layer === 'chords') return null
  const span =
    mark !== 'words' && mark.kind === 'articulation' ? chosenSpan(state) : beatSpan(state)
  return notesOf(draft, layer).some(isAt(span)) ? null : restTaking(draft, layer, span, mark, voice)
}

export function expressionOn(state: EditorState): Expression | null {
  const written = notesMarked(state, { kind: 'expression' }).find((n) => n.marks?.expression)
  const expression = (written ?? chosenRest(state, 'words'))?.marks?.expression
  return expression && markOn(state, { kind: 'expression', expression }) ? expression : null
}

export const wordsHere = (state: EditorState): NoteMarks | undefined =>
  chosenMarks(state) ?? chosenRest(state, 'words')?.marks

export const takesMark = (state: EditorState, mark: MarkChoice): boolean =>
  onEachStaff(state).some((each) => takenHere(each, mark))

const takenHere = (state: EditorState, mark: MarkChoice): boolean =>
  notesHere(state, mark).length > 0 || chosenRest(state, mark) !== null
