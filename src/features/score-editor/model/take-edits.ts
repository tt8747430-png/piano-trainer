import { handsOf, type HandSplit, type QuantisedNote } from '@/entities/take'
import {
  pedalLine,
  voiceField,
  voiceOf,
  type Hand,
  type NoteVoice,
  type OtherVoice,
  type PedalEvent,
  type Tick,
} from '@/shared/lib/music'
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

export const overdubVoice = (chosen: NoteVoice): OtherVoice => (chosen === 1 ? 2 : chosen)

function keptUnder(notes: readonly DraftNote[], span: TickSpan, voice: NoteVoice): DraftNote[] {
  const under = notes.filter((n) => voiceOf(n) === voice)
  return [...notes.filter((n) => voiceOf(n) !== voice), ...clearedIn(under, span)]
}

function writePart(
  draft: Draft,
  { layer, notes }: TakePart,
  span: TickSpan,
  overdub: NoteVoice | null,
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
      ...(overdub !== null && hands ? voiceField(overdub) : {}),
    }
  })
  const before = notesOf(draft, layer)
  const kept =
    overdub === null
      ? clearedIn(before, span)
      : hands
        ? keptUnder(before, span, overdub)
        : [...before]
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
  overdub: NoteVoice | null = null,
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
    ? writePedal(written, pedal, span, overdub !== null)
    : written
}
