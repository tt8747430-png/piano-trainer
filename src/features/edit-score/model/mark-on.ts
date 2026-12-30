import { chosenNotes, chosenSpan } from './chosen'
import {
  hasMark,
  hasPedal,
  hasPedalLevel,
  restTaking,
  type MarkChoice,
  type RestSign,
} from './marks'
import type { EditorState } from './state'

export function markOn(state: EditorState, mark: MarkChoice): boolean {
  const notes = chosenNotes(state)
  if (mark.kind === 'pedal')
    return mark.level === undefined
      ? hasPedal(state.draft, notes, mark.pedal)
      : hasPedalLevel(state.draft, notes, mark.level)
  if (notes.length === 0) return hasMark(chosenRest(state, mark)?.marks, mark)
  return notes.every((n) => hasMark(n.marks, mark))
}

export const chosenRest = (state: EditorState, mark: RestSign) =>
  state.layer === 'chords' || chosenNotes(state).length > 0
    ? null
    : restTaking(state.draft, state.layer, chosenSpan(state), mark, state.voice)

export const takesMark = (state: EditorState, mark: MarkChoice): boolean =>
  chosenNotes(state).length > 0 || chosenRest(state, mark) !== null
