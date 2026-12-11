import type { Tick } from '@/shared/lib/music'
import type { Draft, DraftNote, NoteLayer } from './draft'
import { ratiosCarried } from './note-marks'
import { notesOf, withNotes } from './notes'
import { barsOf, totalTicks } from './timeline'

interface Slot {
  readonly start: Tick
  readonly end: Tick
  readonly notes: readonly DraftNote[]
}

function restsIn(from: Tick, to: Tick, starts: readonly Tick[]): Slot[] {
  if (to <= from) return []
  const cuts = [from, ...starts.filter((at) => at > from && at < to), to]
  return cuts.slice(1).map((end, i) => ({ start: cuts[i] ?? from, end, notes: [] }))
}

function slotsOf(draft: Draft, notes: readonly DraftNote[]): Slot[] {
  const starts = barsOf(draft).map((bar) => bar.start)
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
  const slots = slotsOf(draft, notes)
  const index = slots.findIndex((slot) => slot.start === at)
  const chosen = slots[index]
  const other = slots[index + direction]
  if (!chosen || !other || (chosen.notes.length === 0 && other.notes.length === 0)) return null
  const [first, second] = direction > 0 ? [chosen, other] : [other, chosen]
  const later = first.start + second.end - second.start
  const moved = new Map<DraftNote, DraftNote>([
    ...second.notes.map((n): [DraftNote, DraftNote] => [n, { ...n, startTick: first.start }]),
    ...first.notes.map((n): [DraftNote, DraftNote] => [n, { ...n, startTick: later }]),
  ])
  return {
    draft: withNotes(draft, layer, ratiosCarried(draft.meter, notes, moved)),
    tick: direction > 0 ? later : first.start,
  }
}
