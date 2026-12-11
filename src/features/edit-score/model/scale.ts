import { spellNotes } from './chosen'
import type { Draft, DraftNote, NoteLayer } from './draft'
import { ratiosCarried } from './note-marks'
import { isAt, notesOf, reaching, withNotes, type Where } from './notes'
import type { EditorState } from './state'
import { totalTicks } from './timeline'

export type DurationScale = 0.5 | 2

function scaledFrom(
  taken: readonly DraftNote[],
  by: DurationScale,
): ReadonlyMap<DraftNote, DraftNote> | null {
  if (taken.length === 0) return null
  const start = Math.min(...taken.map((n) => n.startTick))
  const scaled = new Map(
    taken.map((n) => [
      n,
      {
        ...n,
        startTick: start + (n.startTick - start) * by,
        durationTicks: n.durationTicks * by,
      },
    ]),
  )
  return [...scaled.values()].every(
    (n) => Number.isInteger(n.startTick) && Number.isInteger(n.durationTicks),
  )
    ? scaled
    : null
}

export function scaleNotes(draft: Draft, layer: NoteLayer, where: Where, by: DurationScale): Draft {
  const notes = notesOf(draft, layer)
  const moved = scaledFrom(notes.filter(isAt(where)), by)
  if (!moved) return draft
  const scaled = [...moved.values()]
  const start = Math.min(...scaled.map((n) => n.startTick))
  const end = Math.max(...scaled.map((n) => n.startTick + n.durationTicks))
  const covered = (n: DraftNote) =>
    by === 2 && !moved.has(n) && n.startTick >= start && n.startTick < end
  const grown = end > totalTicks(draft) ? reaching(draft, end - 1) : draft
  return withNotes(
    grown,
    layer,
    ratiosCarried(
      grown.meter,
      notes.filter((n) => !covered(n)),
      moved,
      by,
    ),
  )
}

export const canScale = (state: EditorState, by: DurationScale): boolean =>
  scaledFrom(spellNotes(state), by) !== null
