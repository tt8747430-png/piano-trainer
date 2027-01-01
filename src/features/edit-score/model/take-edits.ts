import type { PlacedNote } from '@piano/music/arrangement'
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
} from '@piano/music'
import { isHandLayer, type Draft, type NoteLayer, barAt } from '@/entities/piece'
import { clearedIn, notesOf, reaching, spelledIn, withNotes } from './notes'
import { pedalIn, pedalPasted } from './pedal-in'
import type { TickSpan } from './state'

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

export const overdubVoice = (chosen: NoteVoice): OtherVoice => (chosen === 1 ? 2 : chosen)

function keptUnder(notes: readonly PlacedNote[], span: TickSpan, voice: NoteVoice): PlacedNote[] {
  const under = notes.filter((n) => voiceOf(n) === voice)
  return [...notes.filter((n) => voiceOf(n) !== voice), ...clearedIn(under, span, true)]
}

function writePart(
  draft: Draft,
  { layer, notes }: TakePart,
  span: TickSpan,
  overdub: NoteVoice | null,
): Draft {
  const added = notes.map((n) => {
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
      ...(overdub !== null ? voiceField(overdub) : {}),
    }
  })
  const before = notesOf(draft, layer)
  const kept = overdub === null ? clearedIn(before, span, true) : keptUnder(before, span, overdub)
  return withNotes(draft, layer, [...kept, ...added])
}

function writePedal(
  draft: Draft,
  pedal: readonly PedalEvent[],
  span: TickSpan,
  overdub: boolean,
): Draft {
  const played = pedalIn(pedal, 0, span.to - span.from)
  if (played.length === 0) return draft
  return {
    ...draft,
    pedal: overdub
      ? pedalLine([
          ...draft.pedal,
          ...played.map((event) => ({ ...event, tick: span.from + event.tick })),
        ])
      : pedalPasted(draft.pedal, played, span.from, span.to),
  }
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
