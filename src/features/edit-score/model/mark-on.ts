import { chosenNotes, chosenSpan, markSpan } from './chosen'
import { isAt, notesOf } from './notes'
import {
  chordsHave,
  hasMark,
  hasPedal,
  hasPedalLevel,
  restTaking,
  type MarkChoice,
  type RestSign,
} from './marks'
import type { EditorState } from './state'

export const notesMarked = (state: EditorState, mark: Pick<MarkChoice, 'kind'>) =>
  state.layer === 'chords'
    ? []
    : notesOf(state.draft, state.layer).filter(isAt(markSpan(state, mark)))

export function markOn(state: EditorState, mark: MarkChoice): boolean {
  const notes = notesMarked(state, mark)
  if (mark.kind === 'pedal')
    return mark.level === undefined
      ? hasPedal(state.draft, notes, mark.pedal)
      : hasPedalLevel(state.draft, notes, mark.level)
  if (notes.length === 0) return hasMark(chosenRest(state, mark)?.marks, mark)
  return chordsHave(notes, mark)
}

export const chosenRest = (state: EditorState, mark: RestSign) =>
  state.layer === 'chords' || chosenNotes(state).length > 0
    ? null
    : restTaking(state.draft, state.layer, chosenSpan(state), mark, state.voice)

export const takesMark = (state: EditorState, mark: MarkChoice): boolean =>
  notesMarked(state, mark).length > 0 || chosenRest(state, mark) !== null
