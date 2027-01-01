import type { PlacedNote } from '@piano/music/arrangement'
import type { Tick } from '@piano/music'
import { type Draft, type DraftRest, type NoteLayer, barsOf, totalTicks } from '@/entities/piece'
import { ratiosCarried } from './note-marks'
import { notesOf, withNotes } from './notes'

interface Slot {
  readonly start: Tick
  readonly end: Tick
  readonly notes: readonly PlacedNote[]
}

function restsIn(from: Tick, to: Tick, starts: readonly Tick[]): Slot[] {
  if (to <= from) return []
  const cuts = [from, ...starts.filter((at) => at > from && at < to), to]
  return cuts.slice(1).map((end, i) => ({ start: cuts[i] ?? from, end, notes: [] }))
}

export function beatsToSwap(
  draft: Draft,
  notes: readonly PlacedNote[],
  rests: readonly DraftRest[],
): Slot[] {
  const starts = [
    ...new Set([
      ...barsOf(draft).map((bar) => bar.start),
      ...rests.flatMap((rest) => [rest.startTick, rest.startTick + rest.durationTicks]),
    ]),
  ].sort((a, b) => a - b)
  const onsets = [...new Set(notes.map((n) => n.startTick))].sort((a, b) => a - b)
  const slots: Slot[] = []
  let at: Tick = 0
  for (const onset of onsets) {
    const here = notes.filter((n) => n.startTick === onset)
    const end = Math.max(...here.map((n) => n.startTick + n.durationTicks))
    const sounding = slots.at(-1)
    if (onset < at && sounding) {
      slots[slots.length - 1] = {
        ...sounding,
        end: Math.max(sounding.end, end),
        notes: [...sounding.notes, ...here],
      }
      at = Math.max(at, end)
      continue
    }
    slots.push(...restsIn(at, onset, starts))
    slots.push({ start: onset, end, notes: here })
    at = end
  }
  slots.push(...restsIn(at, totalTicks(draft), starts))
  return slots
}

export function swapped(
  draft: Draft,
  layer: NoteLayer,
  at: Tick,
  direction: -1 | 1,
): { readonly draft: Draft; readonly tick: Tick } | null {
  const notes = notesOf(draft, layer)
  const rests = draft.rests.filter((rest) => rest.layer === layer && rest.voice === undefined)
  const slots = beatsToSwap(draft, notes, rests)
  const index = slots.findIndex((slot) => slot.start === at)
  const chosen = slots[index]
  const other = slots[index + direction]
  if (!chosen || !other || (chosen.notes.length === 0 && other.notes.length === 0)) return null
  const [first, second] = direction > 0 ? [chosen, other] : [other, chosen]
  const later = first.start + second.end - second.start
  const moved = new Map<PlacedNote, PlacedNote>([
    ...second.notes.map((n): [PlacedNote, PlacedNote] => [n, { ...n, startTick: first.start }]),
    ...first.notes.map((n): [PlacedNote, PlacedNote] => [n, { ...n, startTick: later }]),
  ])
  const movedBy = ({ startTick }: DraftRest): Tick => {
    if (startTick >= first.start && startTick < first.end) return later - first.start
    return startTick >= second.start && startTick < second.end ? first.start - second.start : 0
  }
  const next = withNotes(draft, layer, ratiosCarried(draft.meter, notes, moved))
  return {
    draft: {
      ...next,
      rests: draft.rests.map((rest) =>
        rests.includes(rest) ? { ...rest, startTick: rest.startTick + movedBy(rest) } : rest,
      ),
    },
    tick: direction > 0 ? later : first.start,
  }
}
