import { handsOf, type HandSplit, type QuantisedNote } from '@/entities/take'
import { pedalLine, type Hand, type PedalEvent, type Tick } from '@/shared/lib/music'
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
  split: HandSplit,
): TakePart[] {
  if (into !== 'both') return [{ layer: into, notes }]
  const handed = handsOf(notes, split)
  const played = (hand: Hand) =>
    handed.filter((n) => n.hand === hand).map(({ hand: _, ...note }) => note)
  return [
    { layer: 'rh', notes: played('rh') },
    { layer: 'lh', notes: played('lh') },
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
  const added = played.map((n) => {
    const at = span.from + n.startTick
    const marks = {
      ...(n.articulation ? { articulations: [n.articulation] } : {}),
      ...(n.grace ? { grace: n.grace.map((key) => spelledIn(draft, key, at)) } : {}),
    }
    return {
      ...spelledIn(draft, n.midi, at),
      startTick: at,
      durationTicks: n.durationTicks,
      ...(n.articulation || n.grace ? { marks } : {}),
    }
  })
  return withNotes(draft, layer, [...clearedIn(notesOf(draft, layer), span), ...added])
}

function writePedal(draft: Draft, pedal: readonly PedalEvent[], span: TickSpan): Draft {
  const kept = draft.pedal.filter((event) => event.tick < span.from || event.tick >= span.to)
  const played = pedal
    .map((event) => ({ ...event, tick: span.from + event.tick }))
    .filter((event) => event.tick < span.to)
  return played.length > 0 ? { ...draft, pedal: pedalLine([...kept, ...played]) } : draft
}

export function writeTake(
  draft: Draft,
  from: Tick,
  parts: readonly TakePart[],
  pedal: readonly PedalEvent[] = [],
): Draft {
  const notes = parts.flatMap((part) => part.notes)
  if (notes.length === 0) return draft
  const end = notes.reduce((latest, n) => Math.max(latest, n.startTick + n.durationTicks), 0)
  const last = from + end - 1
  const grown = reaching(draft, last)
  const lastBar = barAt(grown, last)
  const span = { from, to: lastBar.start + lastBar.bar.ticks }
  const written = parts.reduce((next, part) => writePart(next, part, span), grown)
  return parts.some((part) => isHandLayer(part.layer)) ? writePedal(written, pedal, span) : written
}
