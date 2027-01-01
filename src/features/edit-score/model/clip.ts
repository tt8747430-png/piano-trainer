import type { PlacedNote } from '@piano/music/arrangement'
import {
  type HandId,
  isHandLayer,
  type DraftBar,
  type Draft,
  type Layer,
  type NoteLayer,
  totalTicks,
} from '@/entities/piece'
import {
  ofPedal,
  pedalLine,
  SIDE_PEDALS,
  spanAt,
  voiceField,
  voiceOf,
  type NoteMarks,
  type NoteVoice,
  type PedalEvent,
  type Span,
  type Tick,
  DYNAMIC_MARKS,
  WORD_MARKS,
} from '@piano/music'
import { clearUnder, insertionAt, makeRoom, notesOf, reaching, spelledIn, withNotes } from './notes'
import { pedalIn, pedalOutside, sideOf } from './pedal-in'
import type { InsertReach, MarkFilter, TickSpan } from './state'
import { spansOn, withSpans } from './spans'
import { endPlaceOf, spanBetween } from './moved-spans'
import { sameInstrument } from './slurs-across'
import { withOssia } from './ossia'

export interface BarsClip {
  readonly kind: 'bars'
  readonly bars: readonly DraftBar[]
  readonly staves: readonly (readonly PlacedNote[])[]
  readonly hands: Readonly<Record<HandId, readonly PlacedNote[]>>
  readonly ossia: Readonly<Partial<Record<HandId, readonly PlacedNote[]>>>
  readonly spans: Draft['spans']
  readonly rests: Draft['rests']
  readonly pedal: Draft['pedal']
}

export interface StaffClip {
  readonly notes: readonly PlacedNote[]
  readonly spans?: readonly Span[]
  readonly pedal?: readonly PedalEvent[]
}

export interface NotesClip extends StaffClip {
  readonly kind: 'notes'
  readonly layer: NoteLayer
  readonly ticks: Tick
  readonly voice?: NoteVoice
  readonly below?: readonly StaffClip[]
}

const LEFT_OUT_MARKS: Readonly<Record<MarkFilter, readonly (keyof NoteMarks)[]>> = {
  dynamics: DYNAMIC_MARKS,
  slurs: [],
  articulations: ['articulations', 'articSide'],
  words: WORD_MARKS,
  pedal: [],
}

const LEFT_OUT_SPANS: Readonly<Record<MarkFilter, readonly Span['kind'][]>> = {
  dynamics: ['hairpin'],
  slurs: ['slur', 'tie'],
  articulations: [],
  words: [],
  pedal: [],
}

function leftOut(n: PlacedNote, without: readonly MarkFilter[]): PlacedNote {
  if (!n.marks || without.length === 0) return n
  const gone = new Set<string>(without.flatMap((filter) => LEFT_OUT_MARKS[filter]))
  const marks = Object.fromEntries(Object.entries(n.marks).filter(([key]) => !gone.has(key)))
  const { marks: _marks, ...plain } = n
  return Object.keys(marks).length > 0 ? { ...plain, marks } : plain
}

export type Clip = BarsClip | NotesClip

export const clipFits = (clip: Clip, layer: Layer): boolean =>
  (clip.kind === 'bars') === (layer === 'chords')

export function copyNotes(
  draft: Draft,
  layer: NoteLayer,
  { from, to }: TickSpan,
  without: readonly MarkFilter[] = [],
  staves: readonly NoteLayer[] = [layer],
): NotesClip {
  const notes = notesOf(draft, layer)
    .filter((n) => n.startTick >= from && n.startTick < to)
    .map((n) => leftOut({ ...n, startTick: n.startTick - from }, without))
  const kinds = new Set(without.flatMap((filter) => LEFT_OUT_SPANS[filter]))
  const spans = spansOn(draft, layer)
    .filter(
      (span) =>
        span.from >= from &&
        span.to <= to &&
        !kinds.has(span.kind) &&
        staves.includes(endPlaceOf(span).layer),
    )
    .map(({ layer: _layer, ...span }) => spanAt(span, span.from - from, span.to - from))
  const pedal = layer === 'lh' && !without.includes('pedal') ? pedalIn(draft.pedal, from, to) : []
  return {
    kind: 'notes',
    layer,
    notes,
    ...(spans.length > 0 ? { spans } : {}),
    ...(pedal.length > 0 ? { pedal } : {}),
    ticks: to - from,
  }
}

export function withoutLines(draft: Draft, layer: NoteLayer, at: Tick, clip: NotesClip): Draft {
  const taken = (span: Draft['spans'][number]) =>
    span.layer === layer &&
    !span.ossia &&
    (clip.spans ?? []).some(
      (each) =>
        each.kind === span.kind &&
        voiceOf(each) === voiceOf(span) &&
        each.from + at === span.from &&
        each.to + at === span.to,
    )
  const pedal = clip.pedal ? pedalOutside(draft.pedal, at, at + clip.ticks) : draft.pedal
  return withSpans(
    { ...draft, pedal: [...pedal] },
    draft.spans.filter((span) => !taken(span)),
  )
}

interface SpansPlace {
  readonly voice?: NoteVoice
  readonly ossia?: true
}

function withClipSpans(
  draft: Draft,
  layer: NoteLayer,
  at: Tick,
  clip: NotesClip,
  { voice, ossia }: SpansPlace = {},
): Draft {
  const end = at + clip.ticks
  const replaced = (span: Draft['spans'][number]) =>
    span.layer === layer &&
    span.ossia === ossia &&
    (voice === undefined || voiceOf(span) === voice) &&
    span.from >= at &&
    span.from < end
  const kept = draft.spans.filter((span) => !replaced(span))
  const placed = (clip.spans ?? []).flatMap((each): Draft['spans'][number][] => {
    const span = { ...spanAt(each, each.from + at, each.to + at), layer }
    const end = endPlaceOf(span)
    if (end.layer !== layer && !sameInstrument(draft, layer, end.layer)) return []
    const own = voice === undefined ? span : spanBetween(span, { layer, voice }, { ...end, voice })
    return own ? [{ ...own, ...(ossia ? { ossia } : {}) }] : []
  })
  return placed.length === 0 && kept.length === draft.spans.length
    ? draft
    : withSpans(draft, [...kept, ...placed])
}

function withClipPedal(draft: Draft, layer: NoteLayer, at: Tick, clip: NotesClip): Draft {
  if (layer !== 'lh' || !clip.pedal) return draft
  return { ...draft, pedal: pedalPasted(draft.pedal, clip.pedal, at, at + clip.ticks) }
}

function pedalPasted(
  events: readonly PedalEvent[],
  pasted: readonly PedalEvent[],
  at: Tick,
  end: Tick,
): PedalEvent[] {
  const lines = [undefined, ...SIDE_PEDALS].flatMap((pedal) =>
    onePedalPasted(ofPedal(events, pedal), ofPedal(pasted, pedal), at, end),
  )
  return pedalLine(lines)
}

function onePedalPasted(
  events: readonly PedalEvent[],
  pasted: readonly PedalEvent[],
  at: Tick,
  end: Tick,
): PedalEvent[] {
  const before = events.filter(({ tick }) => tick < at)
  const after = events.filter(({ tick }) => tick >= end)
  const last = before.at(-1)
  const held = last !== undefined && last.kind !== 'up'
  if (held && last.pedal) return [...events]
  const lifted = events.some(({ tick, kind }) => tick >= at && tick < end && kind === 'up')
  const pressed = lifted ? after : after.slice(held && after[0]?.kind === 'up' ? 1 : 0)
  return [
    ...before,
    ...(held ? [{ ...sideOf(last), tick: at, kind: 'up' as const }] : []),
    ...pasted.map((event) => ({ ...event, tick: event.tick + at })),
    ...pressed,
  ]
}

function fitTo({ notes }: NotesClip, layer: NoteLayer): PlacedNote[] {
  return isHandLayer(layer) ? [...notes] : notes.map(({ cross: _cross, ...n }) => n)
}

const staffWithin = ({ notes, spans, pedal }: StaffClip, room: Tick): StaffClip => ({
  notes: notes.flatMap((n) =>
    n.startTick < room
      ? [{ ...n, durationTicks: Math.min(n.durationTicks, room - n.startTick) }]
      : [],
  ),
  ...(spans ? { spans: spans.filter((span) => span.to <= room) } : {}),
  ...(pedal ? { pedal: pedal.filter((event) => event.tick <= room) } : {}),
})

export function clipWithin(clip: NotesClip, room: Tick): NotesClip {
  if (clip.ticks <= room) return clip
  return {
    ...clip,
    ...staffWithin(clip, room),
    ticks: room,
    ...(clip.below ? { below: clip.below.map((staff) => staffWithin(staff, room)) } : {}),
  }
}

export function pasteNotes(
  draft: Draft,
  layer: NoteLayer,
  at: Tick,
  copied: NotesClip,
  insert: boolean,
  reach: InsertReach = { scope: 'voice', stop: null },
): { readonly draft: Draft; readonly end: Tick } {
  const clip = insert
    ? clipWithin(copied, insertionAt(draft, at, copied.ticks, reach).ticks)
    : copied
  const end = at + clip.ticks
  const placed = fitTo(clip, layer).map((n) => ({ ...n, startTick: n.startTick + at }))
  const last = Math.max(end, ...placed.map((n) => n.startTick + n.durationTicks))
  const roomy = insert ? makeRoom(draft, layer, at, copied.ticks, reach) : draft
  const grown = last > totalTicks(roomy) ? reaching(roomy, last - 1) : roomy
  const written = placed.map((n) => ({ ...n, ...spelledIn(grown, n.midi, n.startTick) }))
  const notes = withNotes(grown, layer, [...clearUnder(grown, layer, at, end), ...written])
  return { draft: withClipPedal(withClipSpans(notes, layer, at, clip), layer, at, clip), end }
}

export function pasteAsOssia(
  draft: Draft,
  hand: HandId,
  at: Tick,
  clip: NotesClip,
): { readonly draft: Draft; readonly end: Tick } {
  const end = at + clip.ticks
  const placed = clip.notes.map(({ lyrics: _lyrics, ...n }) => ({
    ...n,
    startTick: n.startTick + at,
  }))
  const last = Math.max(end, ...placed.map((n) => n.startTick + n.durationTicks))
  const grown = last > totalTicks(draft) ? reaching(draft, last - 1) : draft
  const written = placed.map((n) => ({ ...n, ...spelledIn(grown, n.midi, n.startTick) }))
  const kept = (grown.ossia?.[hand] ?? []).filter((n) => n.startTick < at || n.startTick >= end)
  const drawn = withOssia(grown, hand, [...kept, ...written])
  return { draft: withClipSpans(drawn, hand, at, clip, { ossia: true }), end }
}

export function pasteIntoVoice(
  draft: Draft,
  layer: NoteLayer,
  at: Tick,
  clip: NotesClip,
  voice: NoteVoice,
): { readonly draft: Draft; readonly end: Tick } {
  const end = at + clip.ticks
  const placed = clip.notes.map(({ voice: _voice, ...n }) => ({
    ...n,
    startTick: n.startTick + at,
    ...voiceField(voice),
  }))
  const last = Math.max(end, ...placed.map((n) => n.startTick + n.durationTicks))
  const grown = last > totalTicks(draft) ? reaching(draft, last - 1) : draft
  const written = placed.map((n) => ({ ...n, ...spelledIn(grown, n.midi, n.startTick) }))
  const kept = notesOf(grown, layer).filter(
    (n) => voiceOf(n) !== voice || n.startTick < at || n.startTick >= end,
  )
  const voiced = withNotes(grown, layer, [...kept, ...written])
  return { draft: withClipSpans(voiced, layer, at, clip, { voice }), end }
}

export function pasteArticulations(
  draft: Draft,
  layer: NoteLayer,
  at: Tick,
  clip: NotesClip,
): { readonly draft: Draft; readonly end: Tick } {
  const end = at + clip.ticks
  const notes = notesOf(draft, layer)
  let changed = false
  const next = notes.map((n) => {
    if (n.startTick < at || n.startTick >= end) return n
    const articulations = [
      ...new Set(
        clip.notes
          .filter((each) => each.startTick === n.startTick - at)
          .flatMap((each) => each.marks?.articulations ?? []),
      ),
    ]
    if (articulations.length === 0) return n
    changed = true
    return { ...n, marks: { ...n.marks, articulations } }
  })
  return { draft: changed ? withNotes(draft, layer, next) : draft, end }
}
