import {
  type HandId,
  isHandLayer,
  type DraftBar,
  type DraftNote,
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
  type Span,
  type Tick,
} from '@/shared/lib/music'
import { clearUnder, makeRoom, notesOf, reaching, spelledIn, withNotes } from './notes'
import type { InsertScope, MarkFilter, TickSpan } from './state'
import { spansOn, withSpans } from './spans'
import { withOssia } from './ossia'

export interface BarsClip {
  readonly kind: 'bars'
  readonly bars: readonly DraftBar[]
  readonly staves: readonly (readonly DraftNote[])[]
  readonly hands: Readonly<Record<HandId, readonly DraftNote[]>>
}

export interface NotesClip {
  readonly kind: 'notes'
  readonly layer: NoteLayer
  readonly notes: readonly DraftNote[]
  readonly spans?: readonly Span[]
  readonly ticks: Tick
  readonly below?: readonly (readonly DraftNote[])[]
}

const LEFT_OUT_MARKS: Readonly<Record<MarkFilter, readonly (keyof NoteMarks)[]>> = {
  dynamics: [
    'dynamic',
    'dynamicQualifier',
    'dynamicWords',
    'dynamicEditorial',
    'dynamicLinked',
    'dynamicVoice',
  ],
  slurs: [],
  articulations: ['articulations', 'articSide'],
  words: [
    'text',
    'textStyle',
    'textRuns',
    'textBox',
    'textErase',
    'textBelow',
    'textSystem',
    'expression',
    'tempoQualifier',
    'tempoEquation',
  ],
  pedal: [],
}

const LEFT_OUT_SPANS: Readonly<Record<MarkFilter, Span['kind'] | null>> = {
  dynamics: 'hairpin',
  slurs: 'slur',
  articulations: null,
  words: null,
  pedal: null,
}

function leftOut(n: DraftNote, without: readonly MarkFilter[]): DraftNote {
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
): NotesClip {
  const notes = notesOf(draft, layer)
    .filter((n) => n.startTick >= from && n.startTick < to)
    .map((n) => leftOut({ ...n, startTick: n.startTick - from }, without))
  const kinds = new Set(without.map((filter) => LEFT_OUT_SPANS[filter]))
  const spans = spansOn(draft, layer)
    .filter((span) => span.from >= from && span.to <= to && !kinds.has(span.kind))
    .map(({ layer: _layer, ...span }) => spanAt(span, span.from - from, span.to - from))
  return { kind: 'notes', layer, notes, ...(spans.length > 0 ? { spans } : {}), ticks: to - from }
}

function withClipSpans(draft: Draft, layer: NoteLayer, at: Tick, clip: NotesClip): Draft {
  const end = at + clip.ticks
  const kept = draft.spans.filter(
    (span) => span.layer !== layer || span.ossia || span.from < at || span.from >= end,
  )
  const placed = (clip.spans ?? []).map((span) => ({
    ...spanAt(span, span.from + at, span.to + at),
    layer,
  }))
  return placed.length === 0 && kept.length === draft.spans.length
    ? draft
    : withSpans(draft, [...kept, ...placed])
}

function fitTo({ notes }: NotesClip, layer: NoteLayer): DraftNote[] {
  return isHandLayer(layer) ? [...notes] : notes.map(({ cross: _cross, ...n }) => n)
}

export function pasteNotes(
  draft: Draft,
  layer: NoteLayer,
  at: Tick,
  clip: NotesClip,
  insert: boolean,
  scope: InsertScope = 'voice',
): { readonly draft: Draft; readonly end: Tick } {
  const end = at + clip.ticks
  const placed = fitTo(clip, layer).map((n) => ({ ...n, startTick: n.startTick + at }))
  const last = Math.max(end, ...placed.map((n) => n.startTick + n.durationTicks))
  const roomy = insert ? makeRoom(draft, layer, at, clip.ticks, scope) : draft
  const grown = last > totalTicks(roomy) ? reaching(roomy, last - 1) : roomy
  const written = placed.map((n) => ({ ...n, ...spelledIn(grown, n.midi, n.startTick) }))
  const notes = withNotes(grown, layer, [...clearUnder(grown, layer, at, end), ...written])
  return { draft: withClipSpans(notes, layer, at, clip), end }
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
  return { draft: withOssia(grown, hand, [...kept, ...written]), end }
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
  return { draft: withNotes(grown, layer, [...kept, ...written]), end }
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
