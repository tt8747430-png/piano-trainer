import type { PlacedNote } from '@piano/music/arrangement'
import { spellNotes } from './chosen'
import { type Draft, type NoteLayer, totalTicks } from '@/entities/piece'
import { voiceOf, type Tick } from '@piano/music'
import { carried } from './moved-spans'
import { ratiosCarried } from './note-marks'
import { isAt, notesOf, reaching, withBeatsOf, withNotes, type Where } from './notes'
import type { EditorState } from './state'

export type DurationScale = 0.5 | 2

function scaledFrom(
  taken: readonly PlacedNote[],
  by: DurationScale,
): ReadonlyMap<PlacedNote, PlacedNote> | null {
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
  const taken = notes.filter(isAt(where))
  const moved = scaledFrom(taken, by)
  if (!moved) return draft
  const scaled = [...moved.values()]
  const start = Math.min(...scaled.map((n) => n.startTick))
  const end = Math.max(...scaled.map((n) => n.startTick + n.durationTicks))
  const onsets = new Set(taken.map((n) => n.startTick))
  const covered = (n: PlacedNote) =>
    by === 2 &&
    !moved.has(n) &&
    !onsets.has(n.startTick) &&
    n.startTick >= start &&
    n.startTick < end
  const grown = end > totalTicks(draft) ? reaching(draft, end - 1) : draft
  const sounded = Math.max(...taken.map((n) => n.startTick + n.durationTicks))
  const voices = new Set(taken.map(voiceOf))
  const scaledTick = (tick: Tick) => start + Math.round((tick - start) * by)
  const written = {
    ...withNotes(
      grown,
      layer,
      ratiosCarried(
        grown.meter,
        notes.filter((n) => !covered(n)),
        moved,
        by,
      ),
    ),
    spans: draft.spans.map((span) =>
      span.layer === layer && carried(draft, span, (n) => moved.has(n))
        ? { ...span, from: scaledTick(span.from), to: scaledTick(span.to) }
        : span,
    ),
    rests: draft.rests.map((rest) =>
      rest.layer === layer &&
      voices.has(voiceOf(rest)) &&
      rest.startTick >= start &&
      rest.startTick < sounded
        ? {
            ...rest,
            startTick: scaledTick(rest.startTick),
            durationTicks: Math.round(rest.durationTicks * by),
          }
        : rest,
    ),
  }
  return withBeatsOf(written, layer, notes.filter(covered))
}

export const canScale = (state: EditorState, by: DurationScale): boolean =>
  scaledFrom(spellNotes(state), by) !== null
