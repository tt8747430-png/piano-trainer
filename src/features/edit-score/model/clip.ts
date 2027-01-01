import type { PlacedNote } from '@piano/music/arrangement'
import {
  type HandId,
  type DraftBar,
  type Draft,
  type Layer,
  type NoteLayer,
  totalTicks,
} from '@/entities/piece'
import {
  spanAt,
  voiceField,
  voiceOf,
  type NoteMarks,
  type NoteVoice,
  type PedalEvent,
  type RestMarks,
  type Span,
  type Tick,
  DYNAMIC_MARKS,
  WORD_MARKS,
} from '@piano/music'
import {
  changedHand,
  insertionAt,
  makeRoom,
  notesOf,
  reaching,
  withNotes,
  writtenOver,
} from './notes'
import { pedalIn, pedalOutside, pedalPasted } from './pedal-in'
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
  readonly rests?: readonly RestMarks[]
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

function marksLeft(
  marks: NoteMarks | undefined,
  without: readonly MarkFilter[],
): NoteMarks | undefined {
  if (!marks || without.length === 0) return marks
  const gone = new Set<string>(without.flatMap((filter) => LEFT_OUT_MARKS[filter]))
  const left = Object.fromEntries(Object.entries(marks).filter(([key]) => !gone.has(key)))
  return Object.keys(left).length > 0 ? left : undefined
}

function leftOut({ marks, ...plain }: PlacedNote, without: readonly MarkFilter[]): PlacedNote {
  const left = marksLeft(marks, without)
  return left ? { ...plain, marks: left } : plain
}

export type Clip = BarsClip | NotesClip

export const clipFits = (clip: Clip, layer: Layer): boolean =>
  (clip.kind === 'bars') === (layer === 'chords')

interface CopyOptions {
  readonly without?: readonly MarkFilter[] | undefined
  readonly staves?: readonly NoteLayer[]
  readonly chosen?: (n: PlacedNote) => boolean
}

export function copyNotes(
  draft: Draft,
  layer: NoteLayer,
  { from, to }: TickSpan,
  { without = [], staves = [layer], chosen = () => true }: CopyOptions = {},
): NotesClip {
  const notes = notesOf(draft, layer)
    .filter((n) => n.startTick >= from && n.startTick < to && chosen(n))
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
  const rests = draft.rests.flatMap(({ layer: on, ...rest }) => {
    const marks = marksLeft(rest.marks, without)
    return on === layer && rest.startTick >= from && rest.startTick < to && marks
      ? [{ ...rest, startTick: rest.startTick - from, marks }]
      : []
  })
  const pedal = layer === 'lh' && !without.includes('pedal') ? pedalIn(draft.pedal, from, to) : []
  return {
    kind: 'notes',
    layer,
    notes,
    ...(spans.length > 0 ? { spans } : {}),
    ...(pedal.length > 0 ? { pedal } : {}),
    ...(rests.length > 0 ? { rests } : {}),
    ticks: to - from,
  }
}

export function withoutLines(draft: Draft, layer: NoteLayer, at: Tick, clip: NotesClip): Draft {
  const stands = (span: Draft['spans'][number]) =>
    notesOf(draft, layer).some((n) => n.startTick === span.from && voiceOf(n) === voiceOf(span))
  const taken = (span: Draft['spans'][number]) =>
    span.layer === layer &&
    !span.ossia &&
    !stands(span) &&
    (clip.spans ?? []).some(
      (each) =>
        each.kind === span.kind &&
        voiceOf(each) === voiceOf(span) &&
        each.from + at === span.from &&
        each.to + at === span.to,
    )
  const lifted = (rest: Draft['rests'][number]) =>
    rest.layer === layer &&
    (clip.rests ?? []).some(
      (each) => each.startTick + at === rest.startTick && voiceOf(each) === voiceOf(rest),
    )
  const pedal = clip.pedal ? pedalOutside(draft.pedal, at, at + clip.ticks) : draft.pedal
  const rests =
    (clip.rests ?? []).length > 0 ? draft.rests.filter((rest) => !lifted(rest)) : draft.rests
  return withSpans(
    { ...draft, pedal: [...pedal], rests },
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

function withClipRests(
  draft: Draft,
  layer: NoteLayer,
  at: Tick,
  { rests = [] }: NotesClip,
  voice?: NoteVoice,
): Draft {
  if (rests.length === 0) return draft
  const pasted = rests.map(({ voice: own, ...rest }) => ({
    ...rest,
    layer,
    startTick: rest.startTick + at,
    ...voiceField(voice ?? own ?? 1),
  }))
  const replaced = (rest: Draft['rests'][number]) =>
    pasted.some(
      (each) =>
        each.layer === rest.layer &&
        each.startTick === rest.startTick &&
        voiceOf(each) === voiceOf(rest),
    )
  return { ...draft, rests: [...draft.rests.filter((rest) => !replaced(rest)), ...pasted] }
}

function withClipPedal(draft: Draft, layer: NoteLayer, at: Tick, clip: NotesClip): Draft {
  if (layer !== 'lh' || !clip.pedal) return draft
  return { ...draft, pedal: pedalPasted(draft.pedal, clip.pedal, at, at + clip.ticks) }
}

const fitTo = ({ notes, layer: from }: NotesClip, layer: NoteLayer): PlacedNote[] =>
  notes.map((n) => changedHand(n, from, layer))

const staffWithin = ({ notes, spans, pedal, rests }: StaffClip, room: Tick): StaffClip => ({
  notes: notes.flatMap((n) =>
    n.startTick < room
      ? [{ ...n, durationTicks: Math.min(n.durationTicks, room - n.startTick) }]
      : [],
  ),
  ...(spans ? { spans: spans.filter((span) => span.to <= room) } : {}),
  ...(pedal ? { pedal: pedal.filter((event) => event.tick <= room) } : {}),
  ...(rests ? { rests: rests.filter((rest) => rest.startTick < room) } : {}),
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
  const written = writtenOver(grown, layer, { from: at, to: end }, placed)
  const notes = withClipRests(written, layer, at, clip)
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
  const kept = (grown.ossia?.[hand] ?? []).filter((n) => n.startTick < at || n.startTick >= end)
  const drawn = withOssia(grown, hand, [...kept, ...placed])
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
  const placed = fitTo(clip, layer).map(({ voice: _voice, ...n }) => ({
    ...n,
    startTick: n.startTick + at,
    ...voiceField(voice),
  }))
  const last = Math.max(end, ...placed.map((n) => n.startTick + n.durationTicks))
  const grown = last > totalTicks(draft) ? reaching(draft, last - 1) : draft
  const written = writtenOver(grown, layer, { from: at, to: end }, placed, voice)
  const voiced = withClipRests(written, layer, at, clip, voice)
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
