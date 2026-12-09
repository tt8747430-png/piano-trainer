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

const VOICE_TWO: { readonly voice: 2 } = { voice: 2 }

function keptUnder(notes: readonly DraftNote[], span: TickSpan, hands: boolean): DraftNote[] {
  if (!hands) return [...notes]
  const second = notes.filter((n) => n.voice === 2)
  return [...notes.filter((n) => n.voice !== 2), ...clearedIn(second, span)]
}

function writePart(
  draft: Draft,
  { layer, notes }: TakePart,
  span: TickSpan,
  overdub: boolean,
): Draft {
  const hands = isHandLayer(layer)
  const played = hands ? notes : oneLine(notes)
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
      ...(overdub && hands ? VOICE_TWO : {}),
    }
  })
  const before = notesOf(draft, layer)
  const kept = overdub ? keptUnder(before, span, hands) : clearedIn(before, span)
  return withNotes(draft, layer, [...kept, ...added])
}

function writePedal(
  draft: Draft,
  pedal: readonly PedalEvent[],
  span: TickSpan,
  overdub: boolean,
): Draft {
  const kept = overdub
    ? draft.pedal
    : draft.pedal.filter((event) => event.tick < span.from || event.tick >= span.to)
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
  overdub = false,
): Draft {
  const notes = parts.flatMap((part) => part.notes)
  if (notes.length === 0) return draft
  const end = notes.reduce((latest, n) => Math.max(latest, n.startTick + n.durationTicks), 0)
  const last = from + end - 1
  const grown = reaching(draft, last)
  const lastBar = barAt(grown, last)
  const span = { from, to: lastBar.start + lastBar.bar.ticks }
  const written = parts.reduce((next, part) => writePart(next, part, span, overdub), grown)
  return parts.some((part) => isHandLayer(part.layer))
    ? writePedal(written, pedal, span, overdub)
    : written
}
