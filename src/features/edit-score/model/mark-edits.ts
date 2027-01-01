import type { PlacedNote } from '@piano/music/arrangement'
import {
  ARTICULATIONS,
  FERMATAS,
  LEVELS,
  ON_THE_NOTE,
  ofPedal,
  pedalLine,
  SIDE_PEDALS,
  type CurveSide,
  type NoteMarks,
  type NoteVoice,
  type Offset,
  type Tick,
  isNoOffset,
  isOfTheBeat,
  isSpanKind,
  SPAN_KINDS,
  NO_OFFSET,
  offsetOfPart,
  offsetsWith,
  TICKS_PER_BEAT,
  voiceOf,
  isCurve,
  isCurveKind,
} from '@piano/music'
import {
  isPedalMark,
  moveOf,
  movedTo,
  moveStepped,
  noteRef,
  pedalMarkOf,
  pedalRef,
  sideOfMark,
} from '@piano/music/notation'
import {
  barsOf,
  formatOf,
  withLayoutFormat,
  type Draft,
  type DraftRest,
  type DraftSpan,
  type LayoutRef,
  type NoteLayer,
} from '@/entities/piece'
import { endPlaceOf } from './moved-spans'
import { changedSpan, spanKindOf, spanStarting, spansOn } from './spans'
import type { MarkFilter, TickSpan } from './state'
import { restAt, restMarked } from './marks'
import { changedMarks, remarked, type WritableMarks } from './note-marks'
import { notesOf, withNotes } from './notes'
import { shownRows } from './rows'

export interface MarkRef {
  readonly layer: NoteLayer
  readonly tick: Tick
  readonly kind: string
  readonly to?: Tick
  readonly curve?: CurveSide
}

const FIELDS = [
  'dynamic',
  'expression',
  'swing',
  'numeral',
  'nashville',
  'text',
  'figures',
  'ornament',
  'arpeggio',
  'glissando',
  'octave',
  'bracket',
  'upright',
] as const satisfies readonly (keyof NoteMarks)[]
type Field = (typeof FIELDS)[number]

const fieldOf = (kind: string): Field | undefined => FIELDS.find((field) => field === kind)
const articulationOf = (kind: string) => ARTICULATIONS.find((each) => each === kind)

const MOVABLE = new Set<string>([
  'dynamic',
  'expression',
  'swing',
  'tempo',
  'numeral',
  'nashville',
  'text',
  'figures',
  'ornament',
  'fermata',
  'fermata-short',
  'fermata-long',
  'pedal',
  ...SIDE_PEDALS,
])

export const movesAlong = (kind: string): boolean => MOVABLE.has(kind)

const restsOf = (draft: Draft, layer: NoteLayer): DraftRest[] =>
  draft.rests.filter((rest) => rest.layer === layer)

const markedOf = (draft: Draft, layer: NoteLayer): (PlacedNote | DraftRest)[] => [
  ...notesOf(draft, layer),
  ...restsOf(draft, layer),
]

function remarkedAt(
  draft: Draft,
  layer: NoteLayer,
  at: ReadonlySet<Tick>,
  change: (marks: WritableMarks) => void,
): Draft {
  const next = withNotes(
    draft,
    layer,
    notesOf(draft, layer).map((n) => (at.has(n.startTick) ? remarked(n, change) : n)),
  )
  if (!restsOf(draft, layer).some((rest) => at.has(rest.startTick))) return next
  return {
    ...next,
    rests: next.rests.flatMap((rest) => {
      if (rest.layer !== layer || !at.has(rest.startTick)) return [rest]
      const marks = changedMarks(rest.marks, change)
      return marks ? [{ ...rest, marks }] : []
    }),
  }
}

function without(marks: WritableMarks, kind: string) {
  const articulation = articulationOf(kind)
  if (articulation) {
    const kept = (marks.articulations ?? []).filter((each) => each !== articulation)
    if (kept.length > 0) marks.articulations = kept
    else delete marks.articulations
    return
  }
  const field = fieldOf(kind)
  if (field) delete marks[field]
  if (field === 'bracket') {
    delete marks.lineWords
    delete marks.lineWordsAt
  }
  if (field === 'text') {
    delete marks.textStyle
    delete marks.textRuns
    delete marks.textBox
    delete marks.textErase
    delete marks.textBelow
    delete marks.textSystem
  }
}

type SpanField = 'octave' | 'bracket'
const spanFieldOf = (kind: string): SpanField | undefined =>
  kind === 'octave' || kind === 'bracket' ? kind : undefined

export function spanRun(
  notes: readonly PlacedNote[],
  tick: Tick,
  field: SpanField,
): ReadonlySet<Tick> {
  const line = notes.find((n) => n.startTick === tick)?.marks?.[field]
  const ticks = [...new Set(notes.map((n) => n.startTick))]
    .filter((at) => at >= tick)
    .sort((a, b) => a - b)
  const run = new Set<Tick>()
  for (const at of ticks) {
    if (!notes.some((n) => n.startTick === at && n.marks?.[field] === line)) break
    run.add(at)
  }
  return run
}

const pedalAt = (draft: Draft, { kind, tick }: Pick<MarkRef, 'kind' | 'tick'>) =>
  isPedalMark(kind)
    ? ofPedal(draft.pedal, sideOfMark(kind)).find((event) => event.tick === tick)
    : undefined

function unpedal(draft: Draft, ref: MarkRef): Draft {
  const event = pedalAt(draft, ref)
  if (!event) return draft
  const own = ofPedal(draft.pedal, event.pedal)
  const next = own[own.indexOf(event) + 1]
  const gone = event.kind === 'down' && next?.kind === 'up' ? [event, next] : [event]
  return { ...draft, pedal: pedalLine(draft.pedal.filter((each) => !gone.includes(each))) }
}

export const tiedMidi = (kind: string): number | null => {
  const midi = /^tie(\d+)$/.exec(kind)?.[1]
  return midi === undefined ? null : Number(midi)
}

const holding = (notes: readonly PlacedNote[], { tick, kind }: MarkRef): PlacedNote | undefined => {
  const midi = tiedMidi(kind)
  return notes.find(
    (n) => n.midi === midi && n.startTick < tick && tick < n.startTick + n.durationTicks,
  )
}

function untie(draft: Draft, ref: MarkRef): Draft {
  const notes = notesOf(draft, ref.layer)
  const held = holding(notes, ref)
  if (!held) return draft
  const { marks: _marks, lyrics: _lyrics, finger: _finger, ...plain } = held
  const end = held.startTick + held.durationTicks
  return withNotes(draft, ref.layer, [
    ...notes.filter((n) => n !== held),
    { ...held, durationTicks: ref.tick - held.startTick },
    { ...plain, startTick: ref.tick, durationTicks: end - ref.tick },
  ])
}

export const markAnchor = (draft: Draft, ref: MarkRef): Tick =>
  tiedMidi(ref.kind) === null
    ? ref.tick
    : (holding(notesOf(draft, ref.layer), ref)?.startTick ?? ref.tick)

export function unmark(draft: Draft, { layer, tick, kind, to }: MarkRef): Draft {
  if (isPedalMark(kind)) return unpedal(draft, { layer, tick, kind })
  if (tiedMidi(kind) !== null) return untie(draft, { layer, tick, kind })
  const notes = notesOf(draft, layer)
  if (isSpanKind(kind)) {
    const span = spanStarting(draft, layer, kind, tick, to)
    return span ? changedSpan(draft, span, () => null) : draft
  }
  const span = spanFieldOf(kind)
  const run = span ? spanRun(notes, tick, span) : new Set([tick])
  return remarkedAt(draft, layer, run, (marks) => without(marks, kind))
}

function holdsKind(marks: NoteMarks, kind: string): boolean {
  const articulation = articulationOf(kind)
  if (articulation) return marks.articulations?.includes(articulation) === true
  const field = fieldOf(kind)
  return field !== undefined && marks[field] !== undefined
}

function markOf(
  marked: readonly (PlacedNote | DraftRest)[],
  tick: Tick,
  kind: string,
): Partial<WritableMarks> {
  const marks = marked.find(
    (n) => n.startTick === tick && n.marks !== undefined && holdsKind(n.marks, kind),
  )?.marks
  const articulation = articulationOf(kind)
  if (articulation)
    return marks?.articulations?.includes(articulation) ? { articulations: [articulation] } : {}
  const field = fieldOf(kind)
  if (field === 'text' && marks?.text !== undefined)
    return {
      text: marks.text,
      ...(marks.textStyle ? { textStyle: marks.textStyle } : {}),
      ...(marks.textRuns ? { textRuns: marks.textRuns } : {}),
      ...(marks.textBox ? { textBox: true } : {}),
      ...(marks.textErase ? { textErase: true } : {}),
      ...(marks.textBelow ? { textBelow: true } : {}),
      ...(marks.textSystem ? { textSystem: true } : {}),
    }
  return field && marks?.[field] !== undefined ? { [field]: marks[field] } : {}
}

function repedal(draft: Draft, ref: MarkRef, to: Tick): Draft {
  const moved = pedalAt(draft, ref)
  if (!moved || pedalAt(draft, { ...ref, tick: to })) return draft
  return {
    ...draft,
    pedal: pedalLine(
      draft.pedal.map((event) => (event === moved ? { ...event, tick: to } : event)),
    ),
  }
}

const isStruck = (draft: Draft, layer: NoteLayer, tick: Tick): boolean =>
  notesOf(draft, layer).some((n) => n.startTick === tick)

function voiceOfMark(draft: Draft, ref: MarkRef, layer: NoteLayer): NoteVoice {
  const from = markedOf(draft, ref.layer).find(
    (each) => each.startTick === ref.tick && each.marks && holdsKind(each.marks, ref.kind),
  )
  return layer === ref.layer ? voiceOf(from ?? {}) : 1
}

function laid(
  draft: Draft,
  layer: NoteLayer,
  to: Tick,
  carried: Partial<WritableMarks>,
  voice: NoteVoice,
): Draft {
  const { articulations, ...rest } = carried
  const lay = (marks: WritableMarks) => {
    Object.assign(marks, rest)
    if (articulations)
      marks.articulations = [
        ...(marks.articulations ?? []).filter((each) => !articulations.includes(each)),
        ...articulations,
      ]
  }
  if (isStruck(draft, layer, to)) return remarkedAt(draft, layer, new Set([to]), lay)
  return restMarked(draft, layer, to, voice, (was) => changedMarks(was, lay)) ?? draft
}

function carriedTo(
  draft: Draft,
  ref: MarkRef,
  to: Tick,
  layer: NoteLayer,
): Partial<WritableMarks> | null {
  if (to === ref.tick && layer === ref.layer) return null
  if (
    !isStruck(draft, layer, to) &&
    !(isOfTheBeat(ref.kind) && restAt(draft, layer, to, voiceOfMark(draft, ref, layer)))
  )
    return null
  const carried = markOf(markedOf(draft, ref.layer), ref.tick, ref.kind)
  return Object.keys(carried).length === 0 ? null : carried
}

export const sameMark = (a: MarkRef, b: MarkRef): boolean =>
  a.kind === b.kind &&
  a.tick === b.tick &&
  a.to === b.to &&
  (isPedalMark(a.kind) || a.layer === b.layer)

function startsOf(draft: Draft, layer: NoteLayer, kind: string): Tick[] {
  const span = spanFieldOf(kind)
  const notes = notesOf(draft, layer)
  const marked = span ? notes : markedOf(draft, layer)
  const onsets = [...new Set(marked.map((each) => each.startTick))].sort((a, b) => a - b)
  const holds = (marks: NoteMarks) => (span ? marks[span] !== undefined : holdsKind(marks, kind))
  const carrying = new Set(
    marked.flatMap((each) => (each.marks && holds(each.marks) ? [each.startTick] : [])),
  )
  return onsets.filter(
    (at, i) => carrying.has(at) && !(span && spanRun(notes, onsets[i - 1] ?? -1, span).has(at)),
  )
}

const marksOfKind = (draft: Draft, layer: NoteLayer, kind: string): MarkRef[] =>
  isSpanKind(kind)
    ? spansOn(draft, layer).flatMap((span) =>
        span.kind === kind ? [{ layer, tick: span.from, kind, to: span.to }] : [],
      )
    : startsOf(draft, layer, kind).map((tick) => ({ layer, tick, kind }))

const NOTE_MARKS = [
  ...ARTICULATIONS,
  'ornament',
  'arpeggio',
  'glissando',
  ...SPAN_KINDS,
  'octave',
  'bracket',
  'upright',
  'dynamic',
  'expression',
  'tempo',
  'swing',
  'numeral',
  'nashville',
  'text',
] as const

function marksByTick(draft: Draft, layer: NoteLayer): (tick: Tick) => MarkRef[] {
  const own = NOTE_MARKS.flatMap((kind) => marksOfKind(draft, layer, kind))
  const pressed = draft.pedal.filter((event) => event.kind === 'down')
  return (tick) => [
    ...own.filter((mark) => mark.tick === tick),
    ...pressed
      .filter((event) => event.tick === tick)
      .map(({ pedal }) => ({ layer, tick, kind: pedalMarkOf(pedal) })),
  ]
}

export const marksAt = (draft: Draft, layer: NoteLayer, tick: Tick): MarkRef[] =>
  marksByTick(draft, layer)(tick)

export function marksLike(draft: Draft, ref: MarkRef): MarkRef[] {
  if (isPedalMark(ref.kind))
    return ofPedal(draft.pedal, sideOfMark(ref.kind))
      .filter((event) => event.kind === 'down')
      .map((event) => ({ ...ref, tick: event.tick }))
  const found = shownRows(draft).flatMap((layer) =>
    layer === 'chords' ? [] : marksOfKind(draft, layer, ref.kind),
  )
  return found.length === 0 ? [ref] : found
}

export function moveMark(draft: Draft, ref: MarkRef, to: Tick, layer = ref.layer): Draft {
  if (!movesAlong(ref.kind)) return draft
  if (isPedalMark(ref.kind)) return to === ref.tick ? draft : repedal(draft, ref, to)
  const carried = carriedTo(draft, ref, to, layer)
  return carried
    ? laid(unmark(draft, ref), layer, to, carried, voiceOfMark(draft, ref, layer))
    : draft
}

export function copyMark(draft: Draft, ref: MarkRef, to: Tick, layer = ref.layer): Draft {
  const carried = carriedTo(draft, ref, to, layer)
  return carried ? laid(draft, layer, to, carried, voiceOfMark(draft, ref, layer)) : draft
}

function markPlaces(draft: Draft, layer: NoteLayer, kind: string): Tick[] {
  const onsets = notesOf(draft, layer).map((n) => n.startTick)
  const beats = isOfTheBeat(kind)
    ? barsOf(draft).flatMap(({ start, bar }) =>
        Array.from(
          { length: Math.ceil(bar.ticks / TICKS_PER_BEAT) },
          (_, beat) => start + beat * TICKS_PER_BEAT,
        ),
      )
    : []
  return [...new Set([...onsets, ...beats])].sort((a, b) => a - b)
}

export function placeNear(draft: Draft, layer: NoteLayer, kind: string, tick: Tick): Tick | null {
  return markPlaces(draft, layer, kind).reduce<Tick | null>(
    (best, at) => (best === null || Math.abs(at - tick) < Math.abs(best - tick) ? at : best),
    null,
  )
}

export function markStep(draft: Draft, ref: MarkRef, direction: -1 | 1): Tick | null {
  const places = markPlaces(draft, ref.layer, ref.kind)
  return (
    (direction > 0
      ? places.find((place) => place > ref.tick)
      : places.findLast((place) => place < ref.tick)) ?? null
  )
}

export type MarkEnd = 'start' | 'end'

const STRETCHED = new Set<string>(['slur', 'hairpin', 'octave', 'bracket'])

export const stretches = (kind: string): boolean => STRETCHED.has(kind)

function lineEnd(draft: Draft, { layer, kind, tick, to }: MarkRef): Tick | null {
  if (isSpanKind(kind)) return spanStarting(draft, layer, kind, tick, to)?.to ?? null
  const span = spanFieldOf(kind)
  return span ? ([...spanRun(notesOf(draft, layer), tick, span)].at(-1) ?? null) : null
}

export const lineEndOf = (draft: Draft, ref: MarkRef): Tick | null =>
  stretches(ref.kind) ? lineEnd(draft, ref) : null

export function lineEndLayer(draft: Draft, ref: MarkRef): NoteLayer {
  const span = spanOfRef(draft, ref)
  return span ? endPlaceOf(span).layer : ref.layer
}

function drawn(start: NoteMarks | undefined, kind: string, from: Tick, to: Tick) {
  return (at: Tick, marks: WritableMarks) => {
    if (kind === 'octave' && start?.octave && at >= from && at <= to) marks.octave = start.octave
    if (kind === 'bracket' && start?.bracket && at >= from && at <= to)
      marks.bracket = start.bracket
    if (kind === 'bracket' && at === from) {
      if (start?.lineWords) marks.lineWords = start.lineWords
      if (start?.lineWordsAt) marks.lineWordsAt = start.lineWordsAt
    }
  }
}

export function stretchMark(
  draft: Draft,
  ref: MarkRef,
  end: MarkEnd,
  to: Tick,
): { readonly draft: Draft; readonly tick: Tick } {
  const same = { draft, tick: ref.tick }
  if (!stretches(ref.kind)) return same
  const last = lineEnd(draft, ref)
  if (last === null) return same
  const from = end === 'start' ? to : ref.tick
  const until = end === 'end' ? to : last
  if (from < 0 || from >= until || (from === ref.tick && until === last)) return same
  if (isSpanKind(ref.kind)) {
    const span = spanStarting(draft, ref.layer, ref.kind, ref.tick, ref.to)
    return span
      ? { draft: changedSpan(draft, span, (was) => ({ ...was, from, to: until })), tick: from }
      : same
  }
  const notes = notesOf(draft, ref.layer)
  if (!notes.some((n) => n.startTick === to)) return same
  const start = notes.find((n) => n.startTick === ref.tick)
  const draw = drawn(start?.marks, ref.kind, from, until)
  const lifted = unmark(draft, ref)
  return {
    draft: withNotes(
      lifted,
      ref.layer,
      notesOf(lifted, ref.layer).map((n) =>
        n.startTick >= from && n.startTick <= until
          ? remarked(n, (marks) => draw(n.startTick, marks))
          : n,
      ),
    ),
    tick: from,
  }
}

function flipTie(draft: Draft, ref: MarkRef, side: CurveSide): Draft {
  const notes = notesOf(draft, ref.layer)
  const held = holding(notes, ref)
  if (!held) return draft
  return withNotes(
    draft,
    ref.layer,
    notes.map((n) =>
      n === held
        ? remarked(n, (marks) => {
            marks.tieSide = side
          })
        : n,
    ),
  )
}

export function tupletSided(draft: Draft, layer: NoteLayer, tick: Tick, side: CurveSide): Draft {
  const notes = notesOf(draft, layer)
  if (!notes.some((n) => n.startTick === tick && n.marks?.tupletSide !== side)) return draft
  return withNotes(
    draft,
    layer,
    notes.map((n) =>
      n.startTick === tick
        ? remarked(n, (marks) => {
            marks.tupletSide = side
          })
        : n,
    ),
  )
}

function flipArticulations(draft: Draft, ref: MarkRef, side: CurveSide): Draft {
  if (!ON_THE_NOTE.some((each) => each === ref.kind)) return draft
  return withNotes(
    draft,
    ref.layer,
    notesOf(draft, ref.layer).map((n) =>
      n.startTick === ref.tick && n.marks?.articulations
        ? remarked(n, (marks) => {
            marks.articSide = side
          })
        : n,
    ),
  )
}

function sidedCurve(draft: Draft, ref: MarkRef, side: CurveSide | null): Draft {
  const span = spanStarting(draft, ref.layer, ref.kind, ref.tick, ref.to)
  if (!span || !isCurve(span)) return draft
  return changedSpan(draft, span, () => {
    const { side: _was, ...rest } = span
    return side ? { ...rest, side } : rest
  })
}

export function markPlaced(draft: Draft, ref: MarkRef, side: CurveSide | null): Draft {
  const tie = ref.kind.startsWith('tie')
  if (isCurveKind(ref.kind)) return sidedCurve(draft, ref, side)
  if (side !== null) return tie ? flipTie(draft, ref, side) : flipArticulations(draft, ref, side)
  const notes = notesOf(draft, ref.layer)
  const held = tie ? holding(notes, ref) : undefined
  return withNotes(
    draft,
    ref.layer,
    notes.map((n) => {
      if (tie)
        return n === held
          ? remarked(n, (marks) => {
              delete marks.tieSide
            })
          : n
      return n.startTick === ref.tick && n.marks?.articSide
        ? remarked(n, (marks) => {
            delete marks.articSide
          })
        : n
    }),
  )
}

export function markPlacement(draft: Draft, ref: MarkRef): CurveSide | null {
  const notes = notesOf(draft, ref.layer)
  if (isCurveKind(ref.kind)) {
    const span = spanStarting(draft, ref.layer, ref.kind, ref.tick, ref.to)
    return span && isCurve(span) ? (span.side ?? null) : null
  }
  if (ref.kind.startsWith('tie')) return holding(notes, ref)?.marks?.tieSide ?? null
  return (
    notes.find((n) => n.startTick === ref.tick && n.marks?.articulations)?.marks?.articSide ?? null
  )
}

const FLAGGABLE = new Set<string>([...FIELDS, ...ARTICULATIONS, ...SPAN_KINDS, 'lv'])

export type MarkSet = 'hidden' | 'answers'

const SPAN_FLAGS = { hidden: 'hidden', answers: 'answer' } as const

export const markFlaggable = (ref: MarkRef | null): boolean =>
  ref !== null && FLAGGABLE.has(ref.kind)

export function isMarkIn(draft: Draft, ref: MarkRef, set: MarkSet): boolean {
  if (isSpanKind(ref.kind))
    return spanStarting(draft, ref.layer, ref.kind, ref.tick, ref.to)?.[SPAN_FLAGS[set]] === true
  return markedOf(draft, ref.layer).some(
    (each) => each.startTick === ref.tick && (each.marks?.[set] ?? []).includes(ref.kind),
  )
}

export function markSetToggled(draft: Draft, ref: MarkRef, set: MarkSet): Draft {
  if (!FLAGGABLE.has(ref.kind)) return draft
  const on = !isMarkIn(draft, ref, set)
  const span = isSpanKind(ref.kind)
    ? spanStarting(draft, ref.layer, ref.kind, ref.tick, ref.to)
    : undefined
  if (span)
    return changedSpan(draft, span, () => {
      const { [SPAN_FLAGS[set]]: _was, ...rest } = span
      return on ? { ...rest, [SPAN_FLAGS[set]]: true } : rest
    })
  return remarkedAt(draft, ref.layer, new Set([ref.tick]), (marks) => {
    const kept = (marks[set] ?? []).filter((kind) => kind !== ref.kind)
    const next = on ? [...kept, ref.kind] : kept
    if (next.length > 0) marks[set] = next
    else delete marks[set]
  })
}

const isLevel = (value: unknown): value is (typeof LEVELS)[number] =>
  LEVELS.some((level) => level === value)

export function intensityStepped(draft: Draft, ref: MarkRef, direction: -1 | 1): Draft {
  if (ref.kind !== 'dynamic') return draft
  let changed = false
  const next = remarkedAt(draft, ref.layer, new Set([ref.tick]), (marks) => {
    const now = marks.dynamic
    const level = isLevel(now) ? LEVELS[LEVELS.indexOf(now) + direction] : undefined
    if (!level) return
    changed = true
    marks.dynamic = level
  })
  return changed ? next : draft
}

const NUDGEABLE = new Set<string>([
  ...FIELDS,
  ...FERMATAS,
  ...ARTICULATIONS,
  'hairpin',
  'slur',
  'octave',
  'pedal',
  ...SIDE_PEDALS,
  'lv',
  'breath',
  'caesura',
])
const FARTHEST = 40

export const nudgeable = (ref: MarkRef | null): boolean => ref !== null && NUDGEABLE.has(ref.kind)

const spanOfRef = (draft: Draft, ref: MarkRef): DraftSpan | undefined => {
  const kind = spanKindOf(ref.kind)
  return kind ? spanStarting(draft, ref.layer, kind, ref.tick, ref.to) : undefined
}

export type MoveScope = 'global' | 'local'

export type MoveIn = 'global' | LayoutRef

export const moveIn = ({
  moveScope,
  layoutRef,
}: {
  readonly moveScope: MoveScope
  readonly layoutRef: LayoutRef
}): MoveIn => (moveScope === 'local' ? layoutRef : 'global')

const localRef = (ref: MarkRef): string =>
  isPedalMark(ref.kind) ? pedalRef(ref.tick) : noteRef(ref.layer, ref.tick)

function globalOffsetOf(draft: Draft, ref: MarkRef): Offset {
  if (isPedalMark(ref.kind)) return pedalAt(draft, ref)?.offset ?? NO_OFFSET
  const span = spanOfRef(draft, ref)
  if (span) return offsetOfPart(span.offset, ref.kind)
  const placed = markedOf(draft, ref.layer).find(
    (each) => each.startTick === ref.tick && each.marks?.offset?.[ref.kind] !== undefined,
  )
  return offsetOfPart(placed?.marks?.offset, ref.kind)
}

const localOffsetOf = (draft: Draft, ref: MarkRef, layout: LayoutRef) =>
  moveOf(formatOf(draft.layouts, layout)?.moves, localRef(ref), ref.kind)

export const markOffsetOf = (draft: Draft, ref: MarkRef, layout: LayoutRef): Offset =>
  localOffsetOf(draft, ref, layout) ?? globalOffsetOf(draft, ref)

export const movedLocally = (draft: Draft, ref: MarkRef, layout: LayoutRef): boolean =>
  localOffsetOf(draft, ref, layout) !== undefined

const ACROSS = 80

function withGlobalOffset(draft: Draft, ref: MarkRef, offset: Offset | null): Draft {
  const own = offset && !isNoOffset(offset) ? offset : null
  const chosen = pedalAt(draft, ref)
  if (isPedalMark(ref.kind))
    return {
      ...draft,
      pedal: draft.pedal.map((event) => {
        if (event !== chosen) return event
        const { offset: _was, ...rest } = event
        return own ? { ...rest, offset: own } : rest
      }),
    }
  const span = spanOfRef(draft, ref)
  if (span)
    return changedSpan(draft, span, () => {
      const { offset: _was, ...rest } = span
      const parts = offsetsWith(span.offset, ref.kind, own)
      return parts ? { ...rest, offset: parts } : rest
    })
  return remarkedAt(draft, ref.layer, new Set([ref.tick]), (marks) => {
    const parts = offsetsWith(marks.offset, ref.kind, own)
    if (parts) marks.offset = parts
    else delete marks.offset
  })
}

function withLocalOffset(
  draft: Draft,
  ref: MarkRef,
  offset: Offset | null,
  layout: LayoutRef,
): Draft {
  const format = formatOf(draft.layouts, layout)
  const kept =
    offset && (!isNoOffset(offset) || !isNoOffset(globalOffsetOf(draft, ref))) ? offset : null
  const moves = movedTo(format?.moves, localRef(ref), ref.kind, kept)
  if (moves === format?.moves) return draft
  const { moves: _was, ...rest } = format ?? {}
  return {
    ...draft,
    layouts: withLayoutFormat(draft.layouts, layout, moves ? { ...rest, moves } : rest),
  }
}

const withOffset = (draft: Draft, ref: MarkRef, offset: Offset, where: MoveIn): Draft =>
  where === 'global'
    ? withGlobalOffset(draft, ref, offset)
    : withLocalOffset(draft, ref, offset, where)

const sameOffset = (a: Offset, b: Offset): boolean => a.x === b.x && a.y === b.y

function offsetIn(draft: Draft, ref: MarkRef, where: MoveIn): Offset {
  return where === 'global' ? globalOffsetOf(draft, ref) : markOffsetOf(draft, ref, where)
}

function setOffset(draft: Draft, ref: MarkRef, offset: Offset, where: MoveIn): Draft {
  const was = where === 'global' ? globalOffsetOf(draft, ref) : localOffsetOf(draft, ref, where)
  const same = was !== undefined && sameOffset(was, offset)
  return same ? draft : withOffset(draft, ref, offset, where)
}

export function nudged(draft: Draft, ref: MarkRef, by: number, where: MoveIn): Draft {
  if (!nudgeable(ref)) return draft
  const was = offsetIn(draft, ref, where)
  const y = Math.max(-FARTHEST, Math.min(FARTHEST, was.y + by))
  return y === was.y ? draft : setOffset(draft, ref, { x: was.x, y }, where)
}

const partsOf = (ref: MarkRef): readonly MarkRef[] =>
  ref.kind === 'slur'
    ? [ref, slurEndKey(ref, 'start'), slurEndKey(ref, 'end'), { ...ref, kind: 'arch' }]
    : [ref]

function partReset(draft: Draft, ref: MarkRef, where: MoveIn): Draft {
  if (where !== 'global')
    return localOffsetOf(draft, ref, where) === undefined
      ? draft
      : withLocalOffset(draft, ref, null, where)
  return isNoOffset(globalOffsetOf(draft, ref)) ? draft : withGlobalOffset(draft, ref, null)
}

export const positionReset = (draft: Draft, ref: MarkRef, where: MoveIn): Draft =>
  partsOf(ref).reduce((each, part) => partReset(each, part, where), draft)

const layoutsOf = (draft: Draft): readonly LayoutRef[] => [
  'score',
  ...Object.keys(draft.layouts.parts ?? {}).map((id): LayoutRef => `part:${id}`),
  ...(draft.layouts.custom ?? []).map((custom): LayoutRef => `custom:${custom.id}`),
]

const partResetEverywhere = (draft: Draft, ref: MarkRef): Draft =>
  layoutsOf(draft).reduce(
    (each, layout) =>
      localOffsetOf(each, ref, layout) === undefined
        ? each
        : withLocalOffset(each, ref, null, layout),
    partReset(draft, ref, 'global'),
  )

export const positionResetEverywhere = (draft: Draft, ref: MarkRef): Draft =>
  partsOf(ref).reduce(partResetEverywhere, draft)

export const markMoved = (draft: Draft, ref: MarkRef, layout: LayoutRef): boolean =>
  partsOf(ref).some((part) => !isNoOffset(markOffsetOf(draft, part, layout)))

export function movedInAllLayouts(draft: Draft, ref: MarkRef, layout: LayoutRef): Draft {
  const local = localOffsetOf(draft, ref, layout)
  if (local === undefined) return draft
  return withLocalOffset(withGlobalOffset(draft, ref, local), ref, null, layout)
}

const STEM_REACH = 20
const LEAN = 40

const heightSet = (draft: Draft, ref: MarkRef, y: number, where: MoveIn): Draft =>
  setOffset(draft, ref, { x: offsetIn(draft, ref, where).x, y }, where)

const within = (by: number, least: number, most: number): number =>
  moveStepped(Math.max(least, Math.min(most, by)))

export function arched(draft: Draft, ref: MarkRef, to: Offset, where: MoveIn): Draft {
  if (ref.kind !== 'slur') return draft
  const shape = { x: Math.round(within(to.x, -LEAN, LEAN)), y: within(to.y, 1, FARTHEST) }
  return setOffset(draft, { ...ref, kind: 'arch' }, shape, where)
}

export const slurEndKey = (ref: MarkRef, end: MarkEnd): MarkRef => ({
  ...ref,
  kind: end === 'start' ? 'slurHead' : 'slurTail',
})

export function slurEndMoved(
  draft: Draft,
  ref: MarkRef,
  end: MarkEnd,
  to: Offset,
  where: MoveIn,
): Draft {
  if (ref.kind !== 'slur') return draft
  const place = { x: within(to.x, -ACROSS, ACROSS), y: within(to.y, -FARTHEST, FARTHEST) }
  return setOffset(draft, slurEndKey(ref, end), place, where)
}

export function tieEndKey(draft: Draft, ref: MarkRef, end: MarkEnd): MarkRef | null {
  const held = holding(notesOf(draft, ref.layer), ref)
  if (!held) return null
  return {
    layer: ref.layer,
    tick: held.startTick,
    kind: `tie${held.midi}-${ref.tick - held.startTick}-${end === 'start' ? 'h' : 't'}`,
  }
}

export function tieEndRaised(
  draft: Draft,
  ref: MarkRef,
  end: MarkEnd,
  by: number,
  where: MoveIn,
): Draft {
  const height = tieEndKey(draft, ref, end)
  if (!height) return draft
  return heightSet(draft, height, Math.round(Math.max(-FARTHEST, Math.min(FARTHEST, by))), where)
}

export function beamEndRaised(
  draft: Draft,
  layer: NoteLayer,
  tick: Tick,
  end: MarkEnd,
  by: number,
  where: MoveIn,
): Draft {
  const height = { layer, tick, kind: end === 'start' ? 'beamHead' : 'beamTail' }
  return heightSet(draft, height, Math.round(Math.max(-FARTHEST, Math.min(FARTHEST, by))), where)
}

export function stemLengthened(
  draft: Draft,
  layer: NoteLayer,
  tick: Tick,
  by: number,
  where: MoveIn,
): Draft {
  const ref = { layer, tick, kind: 'stem' }
  return heightSet(draft, ref, Math.round(Math.max(-STEM_REACH, Math.min(STEM_REACH, by))), where)
}

export function placedMark(
  draft: Draft,
  ref: MarkRef,
  along: number,
  by: number,
  where: MoveIn,
): Draft {
  if (!nudgeable(ref)) return draft
  const x = Math.round(Math.max(-ACROSS, Math.min(ACROSS, along)))
  const y = Math.round(Math.max(-FARTHEST, Math.min(FARTHEST, by)))
  return setOffset(draft, ref, { x, y }, where)
}

const FILTERED: Readonly<Record<MarkFilter, (kind: string) => boolean>> = {
  dynamics: (kind) => kind === 'dynamic' || kind === 'hairpin',
  slurs: isCurveKind,
  articulations: (kind) => articulationOf(kind) !== undefined,
  words: (kind) => kind === 'text' || kind === 'expression' || kind === 'tempo',
  pedal: isPedalMark,
}

export function marksIn(
  draft: Draft,
  layer: NoteLayer,
  span: TickSpan,
  only: MarkFilter,
): MarkRef[] {
  const onsets = [
    ...new Set(
      [
        ...notesOf(draft, layer).map((n) => n.startTick),
        ...spansOn(draft, layer).map((each) => each.from),
      ].filter((tick) => tick >= span.from && tick < span.to),
    ),
  ].sort((a, b) => a - b)
  const at = marksByTick(draft, layer)
  return onsets.flatMap((tick) => at(tick).filter((ref) => FILTERED[only](ref.kind)))
}
