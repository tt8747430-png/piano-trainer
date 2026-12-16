import {
  ARTICULATIONS,
  FERMATAS,
  LEVELS,
  ON_THE_NOTE,
  pedalLine,
  type CurveSide,
  type NoteMarks,
  type Tick,
  voiceOf,
} from '@/shared/lib/music'
import { type Draft, type DraftNote, type NoteLayer } from '@/entities/piece'
import type { MarkFilter, TickSpan } from './state'
import { remarked, type WritableMarks } from './note-marks'
import { notesOf, withNotes } from './notes'

export interface MarkRef {
  readonly layer: NoteLayer
  readonly tick: Tick
  readonly kind: string
  readonly curve?: CurveSide
}

const FIELDS = [
  'dynamic',
  'expression',
  'swing',
  'tempo',
  'numeral',
  'nashville',
  'text',
  'figures',
  'ornament',
  'arpeggio',
  'glissando',
  'octave',
  'bracket',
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
])

export const movesAlong = (kind: string): boolean => MOVABLE.has(kind)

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
  if (field === 'text') {
    delete marks.textBox
    delete marks.textBold
    delete marks.textItalic
    delete marks.textErase
    delete marks.textBelow
    delete marks.textUnderline
    delete marks.textStrike
    delete marks.textSystem
  }
}

interface LineEnds {
  readonly starts: (marks: NoteMarks | undefined) => boolean
  readonly ends: (marks: NoteMarks | undefined) => boolean
}

const SLUR: LineEnds = {
  starts: (marks) => marks?.slurStart !== undefined,
  ends: (marks) => marks?.slurEnd === true,
}

const HAIRPIN: LineEnds = {
  starts: (marks) => marks?.hairpin !== undefined && marks.hairpin !== 'end',
  ends: (marks) => marks?.hairpin === 'end',
}

const lineEndsOf = (kind: string): LineEnds | undefined =>
  kind === 'slur' ? SLUR : kind === 'hairpin' ? HAIRPIN : undefined

const lineStart = (notes: readonly DraftNote[], tick: Tick, line: LineEnds) =>
  notes.find((n) => n.startTick === tick && line.starts(n.marks))

function endAfter(notes: readonly DraftNote[], tick: Tick, line: LineEnds): Tick | null {
  const start = lineStart(notes, tick, line)
  if (!start) return null
  const voice = notes.filter((n) => voiceOf(n) === voiceOf(start))
  const onsets = [...new Set(voice.map((n) => n.startTick))]
    .filter((at) => at > tick)
    .sort((a, b) => a - b)
  let depth = 1
  for (const at of onsets) {
    const here = voice.filter((n) => n.startTick === at)
    if (here.some((n) => line.ends(n.marks))) {
      depth -= 1
      if (depth === 0) return at
    }
    if (here.some((n) => line.starts(n.marks))) depth += 1
  }
  return null
}

type SpanField = 'octave' | 'bracket'
const spanFieldOf = (kind: string): SpanField | undefined =>
  kind === 'octave' || kind === 'bracket' ? kind : undefined

function spanRun(notes: readonly DraftNote[], tick: Tick, field: SpanField): ReadonlySet<Tick> {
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

function unpedal(draft: Draft, tick: Tick): Draft {
  const at = draft.pedal.findIndex((event) => event.tick === tick)
  const event = draft.pedal[at]
  if (!event) return draft
  const next = draft.pedal[at + 1]
  const gone = event.kind === 'down' && next?.kind === 'up' ? [event, next] : [event]
  return { ...draft, pedal: pedalLine(draft.pedal.filter((each) => !gone.includes(each))) }
}

export const tiedMidi = (kind: string): number | null => {
  const midi = /^tie(\d+)$/.exec(kind)?.[1]
  return midi === undefined ? null : Number(midi)
}

const holding = (notes: readonly DraftNote[], { tick, kind }: MarkRef): DraftNote | undefined => {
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

export function unmark(draft: Draft, { layer, tick, kind }: MarkRef): Draft {
  if (kind === 'pedal') return unpedal(draft, tick)
  if (tiedMidi(kind) !== null) return untie(draft, { layer, tick, kind })
  const notes = notesOf(draft, layer)
  const line = lineEndsOf(kind)
  if (line) {
    const start = lineStart(notes, tick, line)
    if (!start) return draft
    const end = endAfter(notes, tick, line)
    const lifted = (n: DraftNote) =>
      remarked(n, (marks) => {
        if (kind === 'slur') delete marks.slurStart
        else delete marks.hairpin
      })
    const ended = (n: DraftNote) =>
      remarked(n, (marks) => {
        if (kind === 'slur') delete marks.slurEnd
        else delete marks.hairpin
      })
    return withNotes(
      draft,
      layer,
      notes.map((n) => {
        if (voiceOf(n) !== voiceOf(start)) return n
        if (n.startTick === tick && line.starts(n.marks)) return lifted(n)
        if (n.startTick === end && line.ends(n.marks)) return ended(n)
        return n
      }),
    )
  }
  const span = spanFieldOf(kind)
  const run = span ? spanRun(notes, tick, span) : new Set([tick])
  return withNotes(
    draft,
    layer,
    notes.map((n) => (run.has(n.startTick) ? remarked(n, (marks) => without(marks, kind)) : n)),
  )
}

function holdsKind(marks: NoteMarks, kind: string): boolean {
  const articulation = articulationOf(kind)
  if (articulation) return marks.articulations?.includes(articulation) === true
  const field = fieldOf(kind)
  return field !== undefined && marks[field] !== undefined
}

function markOf(notes: readonly DraftNote[], tick: Tick, kind: string): Partial<WritableMarks> {
  const marks = notes.find(
    (n) => n.startTick === tick && n.marks !== undefined && holdsKind(n.marks, kind),
  )?.marks
  const articulation = articulationOf(kind)
  if (articulation)
    return marks?.articulations?.includes(articulation) ? { articulations: [articulation] } : {}
  const field = fieldOf(kind)
  if (field === 'text' && marks?.text !== undefined)
    return {
      text: marks.text,
      ...(marks.textBox ? { textBox: true } : {}),
      ...(marks.textBold ? { textBold: true } : {}),
      ...(marks.textItalic ? { textItalic: true } : {}),
      ...(marks.textErase ? { textErase: true } : {}),
      ...(marks.textBelow ? { textBelow: true } : {}),
      ...(marks.textUnderline ? { textUnderline: true } : {}),
      ...(marks.textStrike ? { textStrike: true } : {}),
      ...(marks.textSystem ? { textSystem: true } : {}),
    }
  return field && marks?.[field] !== undefined ? { [field]: marks[field] } : {}
}

function repedal(draft: Draft, from: Tick, to: Tick): Draft {
  const moved = draft.pedal.find((event) => event.tick === from)
  if (!moved || draft.pedal.some((event) => event.tick === to)) return draft
  return {
    ...draft,
    pedal: pedalLine(
      draft.pedal.map((event) => (event === moved ? { ...event, tick: to } : event)),
    ),
  }
}

function laid(draft: Draft, layer: NoteLayer, to: Tick, carried: Partial<WritableMarks>): Draft {
  const { articulations, ...rest } = carried
  return withNotes(
    draft,
    layer,
    notesOf(draft, layer).map((n) =>
      n.startTick === to
        ? remarked(n, (marks) => {
            Object.assign(marks, rest)
            if (articulations)
              marks.articulations = [
                ...(marks.articulations ?? []).filter((each) => !articulations.includes(each)),
                ...articulations,
              ]
          })
        : n,
    ),
  )
}

function carriedTo(
  draft: Draft,
  ref: MarkRef,
  to: Tick,
  layer: NoteLayer,
): Partial<WritableMarks> | null {
  if (to === ref.tick && layer === ref.layer) return null
  if (!notesOf(draft, layer).some((n) => n.startTick === to)) return null
  const carried = markOf(notesOf(draft, ref.layer), ref.tick, ref.kind)
  return Object.keys(carried).length === 0 ? null : carried
}

export const sameMark = (a: MarkRef, b: MarkRef): boolean =>
  a.kind === b.kind && a.tick === b.tick && (a.kind === 'pedal' || a.layer === b.layer)

function startsOf(notes: readonly DraftNote[], kind: string): Tick[] {
  const onsets = [...new Set(notes.map((n) => n.startTick))].sort((a, b) => a - b)
  const carries = (at: Tick, has: (marks: NoteMarks) => boolean) =>
    notes.some((n) => n.startTick === at && n.marks !== undefined && has(n.marks))
  if (kind === 'slur') return onsets.filter((at) => carries(at, (m) => Boolean(m.slurStart)))
  if (kind === 'hairpin')
    return onsets.filter((at) => carries(at, (m) => m.hairpin !== undefined && m.hairpin !== 'end'))
  const span = spanFieldOf(kind)
  if (span)
    return onsets.filter(
      (at, i) =>
        carries(at, (m) => m[span] !== undefined) &&
        !spanRun(notes, onsets[i - 1] ?? -1, span).has(at),
    )
  return onsets.filter((at) => carries(at, (m) => holdsKind(m, kind)))
}

const NOTE_MARKS = [
  ...ARTICULATIONS,
  'ornament',
  'arpeggio',
  'glissando',
  'slur',
  'hairpin',
  'octave',
  'bracket',
  'dynamic',
  'expression',
  'tempo',
  'swing',
  'numeral',
  'nashville',
  'text',
] as const

export function marksAt(draft: Draft, layer: NoteLayer, tick: Tick): MarkRef[] {
  const notes = notesOf(draft, layer)
  const own = NOTE_MARKS.filter((kind) => startsOf(notes, kind).includes(tick)).map(
    (kind): MarkRef => ({ layer, tick, kind }),
  )
  const pedalled = draft.pedal.some((event) => event.kind === 'down' && event.tick === tick)
  return pedalled ? [...own, { layer, tick, kind: 'pedal' }] : own
}

export function marksLike(draft: Draft, ref: MarkRef): MarkRef[] {
  if (ref.kind === 'pedal')
    return draft.pedal
      .filter((event) => event.kind === 'down')
      .map((event) => ({ ...ref, tick: event.tick }))
  const ticks = startsOf(notesOf(draft, ref.layer), ref.kind)
  return ticks.length === 0
    ? [ref]
    : ticks.map((tick) => ({ layer: ref.layer, tick, kind: ref.kind }))
}

export function moveMark(draft: Draft, ref: MarkRef, to: Tick, layer = ref.layer): Draft {
  if (!movesAlong(ref.kind)) return draft
  if (ref.kind === 'pedal') return to === ref.tick ? draft : repedal(draft, ref.tick, to)
  const carried = carriedTo(draft, ref, to, layer)
  return carried ? laid(unmark(draft, ref), layer, to, carried) : draft
}

export function copyMark(draft: Draft, ref: MarkRef, to: Tick, layer = ref.layer): Draft {
  const carried = carriedTo(draft, ref, to, layer)
  return carried ? laid(draft, layer, to, carried) : draft
}

export function onsetNear(draft: Draft, layer: NoteLayer, tick: Tick): Tick | null {
  const onsets = notesOf(draft, layer).map((n) => n.startTick)
  return onsets.reduce<Tick | null>(
    (best, at) => (best === null || Math.abs(at - tick) < Math.abs(best - tick) ? at : best),
    null,
  )
}

export function markStep(draft: Draft, ref: MarkRef, direction: -1 | 1): Tick | null {
  const onsets = [...new Set(notesOf(draft, ref.layer).map((n) => n.startTick))].sort(
    (a, b) => a - b,
  )
  const at = onsets.indexOf(ref.tick)
  return at < 0 ? null : (onsets[at + direction] ?? null)
}

export type MarkEnd = 'start' | 'end'

const STRETCHED = new Set<string>(['slur', 'hairpin', 'octave', 'bracket'])

export const stretches = (kind: string): boolean => STRETCHED.has(kind)

function lineEnd(notes: readonly DraftNote[], { kind, tick }: MarkRef): Tick | null {
  const line = lineEndsOf(kind)
  if (line) return endAfter(notes, tick, line)
  const span = spanFieldOf(kind)
  return span ? ([...spanRun(notes, tick, span)].at(-1) ?? null) : null
}

export const lineEndOf = (draft: Draft, ref: MarkRef): Tick | null =>
  stretches(ref.kind) ? lineEnd(notesOf(draft, ref.layer), ref) : null

function drawn(start: NoteMarks | undefined, kind: string, from: Tick, to: Tick) {
  return (at: Tick, marks: WritableMarks) => {
    if (kind === 'slur') {
      if (at === from) marks.slurStart = start?.slurStart ?? true
      if (at === to) marks.slurEnd = true
    }
    if (kind === 'hairpin' && start?.hairpin && start.hairpin !== 'end') {
      if (at === from) marks.hairpin = start.hairpin
      if (at === to) marks.hairpin = 'end'
    }
    if (kind === 'octave' && start?.octave && at >= from && at <= to) marks.octave = start.octave
    if (kind === 'bracket' && start?.bracket && at >= from && at <= to)
      marks.bracket = start.bracket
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
  const notes = notesOf(draft, ref.layer)
  const last = lineEnd(notes, ref)
  if (last === null || !notes.some((n) => n.startTick === to)) return same
  const from = end === 'start' ? to : ref.tick
  const until = end === 'end' ? to : last
  if (from >= until || (from === ref.tick && until === last)) return same
  const line = lineEndsOf(ref.kind)
  const start = line
    ? lineStart(notes, ref.tick, line)
    : notes.find((n) => n.startTick === ref.tick)
  const draw = drawn(start?.marks, ref.kind, from, until)
  const lifted = unmark(draft, ref)
  const touched = (n: DraftNote) =>
    spanFieldOf(ref.kind)
      ? n.startTick >= from && n.startTick <= until
      : (n.startTick === from || n.startTick === until) &&
        start !== undefined &&
        voiceOf(n) === voiceOf(start)
  return {
    draft: withNotes(
      lifted,
      ref.layer,
      notesOf(lifted, ref.layer).map((n) =>
        touched(n) ? remarked(n, (marks) => draw(n.startTick, marks)) : n,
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

function flipSlur(draft: Draft, ref: MarkRef, side: CurveSide): Draft {
  if (ref.kind !== 'slur') return draft
  return withNotes(
    draft,
    ref.layer,
    notesOf(draft, ref.layer).map((n) =>
      n.startTick === ref.tick && n.marks?.slurStart
        ? remarked(n, (marks) => {
            marks.slurStart = side
          })
        : n,
    ),
  )
}

export function markPlaced(draft: Draft, ref: MarkRef, side: CurveSide | null): Draft {
  const tie = ref.kind.startsWith('tie')
  if (side !== null)
    return ref.kind === 'slur'
      ? flipSlur(draft, ref, side)
      : tie
        ? flipTie(draft, ref, side)
        : flipArticulations(draft, ref, side)
  const notes = notesOf(draft, ref.layer)
  const held = tie ? holding(notes, ref) : undefined
  return withNotes(
    draft,
    ref.layer,
    notes.map((n) => {
      if (ref.kind === 'slur')
        return n.startTick === ref.tick && n.marks?.slurStart
          ? remarked(n, (marks) => {
              marks.slurStart = true
            })
          : n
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
  if (ref.kind === 'slur') {
    const start = notes.find((n) => n.startTick === ref.tick && n.marks?.slurStart)?.marks
      ?.slurStart
    return start === undefined || start === true ? null : start
  }
  if (ref.kind.startsWith('tie')) return holding(notes, ref)?.marks?.tieSide ?? null
  return (
    notes.find((n) => n.startTick === ref.tick && n.marks?.articulations)?.marks?.articSide ?? null
  )
}

const HIDEABLE = new Set<string>([...FIELDS, ...ARTICULATIONS, 'hairpin', 'slur', 'lv'])

export const hideable = (ref: MarkRef | null): boolean => ref !== null && HIDEABLE.has(ref.kind)

export function isHidden(draft: Draft, ref: MarkRef): boolean {
  return notesOf(draft, ref.layer).some(
    (n) => n.startTick === ref.tick && (n.marks?.hidden ?? []).includes(ref.kind),
  )
}

export function toggleHidden(draft: Draft, ref: MarkRef): Draft {
  if (!HIDEABLE.has(ref.kind)) return draft
  const hide = !isHidden(draft, ref)
  return withNotes(
    draft,
    ref.layer,
    notesOf(draft, ref.layer).map((n) =>
      n.startTick === ref.tick
        ? remarked(n, (marks) => {
            const kept = (marks.hidden ?? []).filter((kind) => kind !== ref.kind)
            const next = hide ? [...kept, ref.kind] : kept
            if (next.length > 0) marks.hidden = next
            else delete marks.hidden
          })
        : n,
    ),
  )
}

const isLevel = (value: unknown): value is (typeof LEVELS)[number] =>
  LEVELS.some((level) => level === value)

export function intensityStepped(draft: Draft, ref: MarkRef, direction: -1 | 1): Draft {
  if (ref.kind !== 'dynamic') return draft
  let changed = false
  const notes = notesOf(draft, ref.layer).map((n) => {
    const now = n.marks?.dynamic
    if (n.startTick !== ref.tick || !isLevel(now)) return n
    const next = LEVELS[LEVELS.indexOf(now) + direction]
    if (!next) return n
    changed = true
    return remarked(n, (marks) => {
      marks.dynamic = next
    })
  })
  return changed ? withNotes(draft, ref.layer, notes) : draft
}

const NUDGEABLE = new Set<string>([
  ...FIELDS,
  ...FERMATAS,
  ...ARTICULATIONS,
  'hairpin',
  'slur',
  'octave',
  'pedal',
  'lv',
  'breath',
  'caesura',
])
const FARTHEST = 40

export const nudgeable = (ref: MarkRef | null): boolean => ref !== null && NUDGEABLE.has(ref.kind)

const pedalAt = (draft: Draft, ref: MarkRef) =>
  ref.kind === 'pedal' ? draft.pedal.find((event) => event.tick === ref.tick) : undefined

export function offsetOf(draft: Draft, ref: MarkRef): number {
  if (ref.kind === 'pedal') return pedalAt(draft, ref)?.place?.y ?? 0
  const held = notesOf(draft, ref.layer).find(
    (n) => n.startTick === ref.tick && n.marks?.offsets?.[ref.kind] !== undefined,
  )
  return held?.marks?.offsets?.[ref.kind] ?? 0
}

export function markShiftOf(draft: Draft, ref: MarkRef): number {
  if (ref.kind === 'pedal') return pedalAt(draft, ref)?.place?.x ?? 0
  const held = notesOf(draft, ref.layer).find(
    (n) => n.startTick === ref.tick && n.marks?.shifts?.[ref.kind] !== undefined,
  )
  return held?.marks?.shifts?.[ref.kind] ?? 0
}

const ACROSS = 80

function withPlace(draft: Draft, ref: MarkRef, along: number, by: number): Draft {
  if (ref.kind === 'pedal')
    return {
      ...draft,
      pedal: draft.pedal.map((event) => {
        if (event.tick !== ref.tick) return event
        const { place: _was, ...rest } = event
        return along === 0 && by === 0 ? rest : { ...rest, place: { x: along, y: by } }
      }),
    }
  return withNotes(
    draft,
    ref.layer,
    notesOf(draft, ref.layer).map((n) =>
      n.startTick === ref.tick
        ? remarked(n, (marks) => {
            const { [ref.kind]: _was, ...kept } = marks.offsets ?? {}
            const offsets = by === 0 ? kept : { ...kept, [ref.kind]: by }
            if (Object.keys(offsets).length > 0) marks.offsets = offsets
            else delete marks.offsets
            const { [ref.kind]: _wasAlong, ...keptAlong } = marks.shifts ?? {}
            const shifts = along === 0 ? keptAlong : { ...keptAlong, [ref.kind]: along }
            if (Object.keys(shifts).length > 0) marks.shifts = shifts
            else delete marks.shifts
          })
        : n,
    ),
  )
}

export function nudged(draft: Draft, ref: MarkRef, by: number | null): Draft {
  if (!nudgeable(ref)) return draft
  const was = offsetOf(draft, ref)
  const along = markShiftOf(draft, ref)
  if (by === null) return was === 0 && along === 0 ? draft : withPlace(draft, ref, 0, 0)
  const next = Math.max(-FARTHEST, Math.min(FARTHEST, was + by))
  return next === was ? draft : withPlace(draft, ref, along, next)
}

const STEM_REACH = 20
const DEEPEST = 16

export function arched(draft: Draft, ref: MarkRef, depth: number): Draft {
  if (ref.kind !== 'slur') return draft
  const arch = { ...ref, kind: 'arch' }
  const by = Math.round(Math.max(1, Math.min(DEEPEST, depth)))
  return by === offsetOf(draft, arch) ? draft : withPlace(draft, arch, 0, by)
}

export function slurEndRaised(draft: Draft, ref: MarkRef, end: MarkEnd, by: number): Draft {
  if (ref.kind !== 'slur') return draft
  const height = { ...ref, kind: end === 'start' ? 'slurHead' : 'slurTail' }
  const y = Math.round(Math.max(-FARTHEST, Math.min(FARTHEST, by)))
  return y === offsetOf(draft, height) ? draft : withPlace(draft, height, 0, y)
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

export function tieEndRaised(draft: Draft, ref: MarkRef, end: MarkEnd, by: number): Draft {
  const height = tieEndKey(draft, ref, end)
  if (!height) return draft
  const y = Math.round(Math.max(-FARTHEST, Math.min(FARTHEST, by)))
  return y === offsetOf(draft, height) ? draft : withPlace(draft, height, 0, y)
}

export function beamEndRaised(
  draft: Draft,
  layer: NoteLayer,
  tick: Tick,
  end: MarkEnd,
  by: number,
): Draft {
  const height = { layer, tick, kind: end === 'start' ? 'beamHead' : 'beamTail' }
  const y = Math.round(Math.max(-FARTHEST, Math.min(FARTHEST, by)))
  return y === offsetOf(draft, height) ? draft : withPlace(draft, height, 0, y)
}

export function stemLengthened(draft: Draft, layer: NoteLayer, tick: Tick, by: number): Draft {
  const ref = { layer, tick, kind: 'stem' }
  const y = Math.round(Math.max(-STEM_REACH, Math.min(STEM_REACH, by)))
  return y === offsetOf(draft, ref) ? draft : withPlace(draft, ref, 0, y)
}

export function placedMark(draft: Draft, ref: MarkRef, along: number, by: number): Draft {
  if (!nudgeable(ref)) return draft
  const x = Math.round(Math.max(-ACROSS, Math.min(ACROSS, along)))
  const y = Math.round(Math.max(-FARTHEST, Math.min(FARTHEST, by)))
  return x === markShiftOf(draft, ref) && y === offsetOf(draft, ref)
    ? draft
    : withPlace(draft, ref, x, y)
}

const FILTERED: Readonly<Record<MarkFilter, (kind: string) => boolean>> = {
  dynamics: (kind) => kind === 'dynamic' || kind === 'hairpin',
  slurs: (kind) => kind === 'slur',
  articulations: (kind) => articulationOf(kind) !== undefined,
  words: (kind) => kind === 'text' || kind === 'expression' || kind === 'tempo',
  pedal: (kind) => kind === 'pedal',
}

export function marksIn(
  draft: Draft,
  layer: NoteLayer,
  span: TickSpan,
  only: MarkFilter,
): MarkRef[] {
  const onsets = [
    ...new Set(
      notesOf(draft, layer)
        .map((n) => n.startTick)
        .filter((tick) => tick >= span.from && tick < span.to),
    ),
  ].sort((a, b) => a - b)
  return onsets.flatMap((tick) =>
    marksAt(draft, layer, tick).filter((ref) => FILTERED[only](ref.kind)),
  )
}
