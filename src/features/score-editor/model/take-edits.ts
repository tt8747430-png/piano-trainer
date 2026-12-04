import type { QuantisedNote } from '@/entities/take'
import type { Midi, Tick } from '@/shared/lib/music'
import { isHandLayer, type Draft, type DraftNote, type NoteLayer } from './draft'
import { notesOf, oneLine, reaching, spelledIn, withNotes } from './notes'
import type { TickSpan } from './state'
import { barAt } from './timeline'

export type TakeInto = 'both' | NoteLayer

export interface TakePart {
  readonly layer: NoteLayer
  readonly notes: readonly QuantisedNote[]
}

export function takeParts(
  notes: readonly QuantisedNote[],
  into: TakeInto,
  split: Midi,
): TakePart[] {
  if (into !== 'both') return [{ layer: into, notes }]
  return [
    { layer: 'rh', notes: notes.filter((n) => n.midi >= split) },
    { layer: 'lh', notes: notes.filter((n) => n.midi < split) },
  ]
}

const clearedIn = (notes: readonly DraftNote[], { from, to }: TickSpan): DraftNote[] =>
  notes.flatMap((n) => {
    if (n.startTick >= from && n.startTick < to) return []
    return n.startTick < from && n.startTick + n.durationTicks > from
      ? [{ ...n, durationTicks: from - n.startTick }]
      : [n]
  })

function writePart(draft: Draft, { layer, notes }: TakePart, span: TickSpan): Draft {
  const played = isHandLayer(layer) ? notes : oneLine(notes)
  const added = played.map((n) => ({
    ...spelledIn(draft, n.midi, span.from + n.startTick),
    startTick: span.from + n.startTick,
    durationTicks: n.durationTicks,
  }))
  return withNotes(draft, layer, [...clearedIn(notesOf(draft, layer), span), ...added])
}

export function writeTake(draft: Draft, from: Tick, parts: readonly TakePart[]): Draft {
  const notes = parts.flatMap((part) => part.notes)
  if (notes.length === 0) return draft
  const end = notes.reduce((latest, n) => Math.max(latest, n.startTick + n.durationTicks), 0)
  const last = from + end - 1
  const grown = reaching(draft, last)
  const lastBar = barAt(grown, last)
  const span = { from, to: lastBar.start + lastBar.bar.ticks }
  return parts.reduce((next, part) => writePart(next, part, span), grown)
}
