import type { Draft, NoteLayer } from '@/entities/piece'
import { spellNotesAcross } from './chosen'
import type { Where } from './notes'
import { markedWhere } from './stems'
import type { EditorState } from './state'

export const velocityNotes = (
  draft: Draft,
  layer: NoteLayer,
  where: Where,
  velocity: number | null,
): Draft => markedWhere(draft, layer, where, 'velocity', velocity)

export const chosenVelocity = (state: EditorState): number | null => {
  const chosen = spellNotesAcross(state)
  const [first] = chosen
  const velocity = first?.marks?.velocity
  return velocity !== undefined && chosen.every((n) => n.marks?.velocity === velocity)
    ? velocity
    : null
}
