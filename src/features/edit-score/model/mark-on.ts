import { chosenNotes } from './chosen'
import { hasMark, hasPedal, hasPedalLevel, type MarkChoice } from './marks'
import type { EditorState } from './state'

export function markOn(state: EditorState, mark: MarkChoice): boolean {
  const notes = chosenNotes(state)
  if (mark.kind === 'pedal')
    return mark.level === undefined
      ? hasPedal(state.draft, notes, mark.pedal)
      : hasPedalLevel(state.draft, notes, mark.level)
  return notes.length > 0 && notes.every((n) => hasMark(n.marks, mark))
}
