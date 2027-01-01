import type { PlacedNote } from '@piano/music/arrangement'
import { voiceOf, type Tick } from '@piano/music'
import { needsRatio, ratioWindow, type Tuplet } from '@piano/music/notation'
import { type Draft, type NoteLayer } from '@/entities/piece'
import { withNoteMark } from './note-marks'
import { notesOf, withNotes } from './notes'
import type { ChosenValue } from './values'

const windowOf = (n: PlacedNote, draft: Draft) =>
  n.marks?.ratio ? ratioWindow(n.marks.ratio, draft.meter) : null

const holdsOpen = (owner: PlacedNote, n: PlacedNote, draft: Draft, tuplet?: Tuplet): boolean => {
  const window = windowOf(owner, draft)
  return (
    window !== null &&
    voiceOf(owner) === voiceOf(n) &&
    (tuplet === undefined || sameTuplet(window.tuplet, tuplet)) &&
    owner.startTick <= n.startTick &&
    n.startTick < owner.startTick + window.ticks
  )
}

export function ratioAt(draft: Draft, layer: NoteLayer, anchor: PlacedNote): Tuplet | null {
  const owner = notesOf(draft, layer).find((n) => holdsOpen(n, anchor, draft))
  return owner ? (windowOf(owner, draft)?.tuplet ?? null) : null
}

const sameTuplet = (a: Tuplet, b: Tuplet) => a.num === b.num && a.numbase === b.numbase

export function withRatio(
  draft: Draft,
  layer: NoteLayer,
  onsets: readonly Tick[],
  value: ChosenValue,
): Draft {
  const { tuplet } = value
  const taken = new Set(onsets)
  const kept = notesOf(draft, layer).map((n) =>
    taken.has(n.startTick) && n.marks?.ratio ? withNoteMark(n, 'ratio', null) : n,
  )
  if (!tuplet || !needsRatio(tuplet, draft.meter)) return withNotes(draft, layer, kept)
  const ratio = { num: tuplet.num, numbase: tuplet.numbase, unit: value.value }
  const marked = [...taken]
    .sort((a, b) => a - b)
    .reduce<readonly PlacedNote[]>(
      (notes, at) =>
        notes.map((n) =>
          n.startTick !== at ||
          notes.some((owner) => owner.startTick < at && holdsOpen(owner, n, draft, tuplet))
            ? n
            : withNoteMark(n, 'ratio', ratio),
        ),
      kept,
    )
  return withNotes(draft, layer, marked)
}
