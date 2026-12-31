import { beatSpan, chosenSpan, markSpan } from './chosen'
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

export const takesMark = (state: EditorState, mark: MarkChoice): boolean =>
  notesMarked(state, mark).length > 0 || chosenRest(state, mark) !== null
