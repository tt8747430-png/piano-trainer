import type { PlacedNote } from '@piano/music/arrangement'
import type { Draft, NoteLayer } from '@/entities/piece'
import { spellNotes } from './chosen'
import { isAt, notesOf, withNotes, type Where } from './notes'
import type { EditorState } from './state'

export function velocityNotes(
  draft: Draft,
  layer: NoteLayer,
  where: Where,
  velocity: number | null,
): Draft {
  const notes = notesOf(draft, layer)
  const taken = new Set(notes.filter(isAt(where)))
  if (taken.size === 0) return draft
  const set = (n: PlacedNote): PlacedNote => {
    const { velocity: _was, ...rest } = n.marks ?? {}
    const marks = velocity === null ? rest : { ...rest, velocity }
    const { marks: _old, ...plain } = n
    return Object.keys(marks).length > 0 ? { ...plain, marks } : plain
  }
  return withNotes(
    draft,
    layer,
    notes.map((n) => (taken.has(n) ? set(n) : n)),
  )
}

export const chosenVelocity = (state: EditorState): number | null => {
  const chosen = spellNotes(state)
  const [first] = chosen
  const velocity = first?.marks?.velocity
  return velocity !== undefined && chosen.every((n) => n.marks?.velocity === velocity)
    ? velocity
    : null
}
