import { oncePer } from '@/shared/lib'
import type { PlacedNote } from '@piano/music/arrangement'
import {
  numeralOf,
  nashvilleNumber,
  numeralText,
  type Articulation,
  type Dynamic,
  type Expression,
  type NoteMarks,
  type NoteVoice,
  type OctaveLine,
  type Ornament,
  type Pedal,
  type PedalEvent,
  ofPedal,
  pedalLine,
  type SidePedal,
  rivalsOf,
  type SwingMark,
  type TremoloStrokes,
  type Arpeggio,
  type UprightLine,
  type Tick,
  type DynamicQualifier,
  type TempoQualifier,
  type TempoEquation,
  isRelativeTempo,
  type PedalLevel,
  TICKS_PER_BEAT,
  FERMATAS,
  voiceField,
  figuresResolving,
  type TextRun,
  NOTE_VOICES,
  voiceOf,
} from '@piano/music'
import {
  DEFAULT_TEXT,
  flagsOfLetters,
  runsAfterTyping,
  withLetterFlag,
  type Letters,
  type CharacterFlag,
  type TextStyles,
} from '@piano/music/notation'
import { pedalSpanAt } from '@/shared/lib/schedule'
import {
  type Draft,
  type DraftRest,
  type NoteLayer,
  barsOf,
  chordAt,
  keyAt,
} from '@/entities/piece'
import { dropMark, remarked, type WritableMarks } from './note-marks'
import { isAt, notesOf, withNotes, type Where } from './notes'

export type MarkChoice =
  | { readonly kind: 'articulation'; readonly articulation: Articulation }
  | { readonly kind: 'ornament'; readonly ornament: Ornament }
  | { readonly kind: 'arpeggio'; readonly arpeggio: Arpeggio }
  | { readonly kind: 'upright'; readonly upright: UprightLine }
  | { readonly kind: 'octave'; readonly octave: OctaveLine }
  | {
      readonly kind: 'dynamic'
      readonly dynamic: Dynamic
      readonly qualifier?: DynamicQualifier
      readonly words?: string
      readonly wordsFirst?: true
      readonly bracketed?: boolean
    }
  | {
      readonly kind: 'expression'
      readonly expression: Expression
      readonly qualifier?: TempoQualifier
    }
  | { readonly kind: 'dynamicQualifier'; readonly qualifier: DynamicQualifier }
  | { readonly kind: 'tempoQualifier'; readonly qualifier: TempoQualifier }
  | { readonly kind: 'tempoEquation'; readonly equation: TempoEquation }
  | {
      readonly kind: 'pedal'
      readonly pedal: Pedal
      readonly side?: SidePedal
      readonly level?: PedalLevel | 'full'
    }
  | { readonly kind: 'swing'; readonly swing: SwingMark }
  | { readonly kind: 'twoNoteTremolo'; readonly strokes: TremoloStrokes }

export function hasMark(marks: NoteMarks | undefined, mark: MarkChoice): boolean {
  switch (mark.kind) {
    case 'articulation':
      return marks?.articulations?.includes(mark.articulation) ?? false
    case 'ornament':
      return marks?.ornament === mark.ornament
    case 'octave':
      return marks?.octave === mark.octave
    case 'dynamic':
      return (
        marks?.dynamic === mark.dynamic &&
        marks.dynamicQualifier === mark.qualifier &&
        marks.dynamicWords === mark.words &&
        marks.dynamicWordsFirst === mark.wordsFirst &&
        (mark.bracketed === undefined || (marks.dynamicEditorial ?? false) === mark.bracketed)
      )
    case 'expression':
      return (
        marks?.expression === mark.expression &&
        (mark.qualifier === undefined || marks.tempoQualifier === mark.qualifier)
      )
    case 'dynamicQualifier':
      return marks?.dynamicQualifier === mark.qualifier
    case 'tempoQualifier':
      return marks?.tempoQualifier === mark.qualifier
    case 'tempoEquation':
      return (
        marks?.tempoEquation?.from === mark.equation.from &&
        marks.tempoEquation.to === mark.equation.to
      )
    case 'pedal':
      return false
    case 'swing':
      return marks?.swing === mark.swing
    case 'twoNoteTremolo':
      return marks?.twoNoteTremolo === mark.strokes
    case 'arpeggio':
      return marks?.arpeggio === mark.arpeggio
    case 'upright':
      return marks?.upright === mark.upright
  }
}

export const chordsHave = (notes: readonly PlacedNote[], mark: MarkChoice): boolean =>
  notes.every((n) =>
    notes.some(
      (other) =>
        other.startTick === n.startTick && other.voice === n.voice && hasMark(other.marks, mark),
    ),
  )

function withMark(
  marks: NoteMarks | undefined,
  mark: MarkChoice,
  on: boolean,
): NoteMarks | undefined {
  const next: WritableMarks = { ...marks }
  switch (mark.kind) {
    case 'articulation': {
      if (on) {
        const rivals = rivalsOf(mark.articulation)
        const kept = (marks?.articulations ?? []).filter((a) => !rivals.includes(a))
        next.articulations = [...kept, mark.articulation]
      } else dropMark(next, mark.articulation)
      break
    }
    case 'ornament':
      if (on) {
        next.ornament = mark.ornament
        if (mark.ornament !== 'trill') {
          delete next.trillAccidental
          delete next.trillUpper
        }
      } else if (next.ornament === mark.ornament) dropMark(next, 'ornament')
      break
    case 'octave':
      if (on) next.octave = mark.octave
      else if (next.octave === mark.octave) dropMark(next, 'octave')
      break
    case 'dynamic':
      if (on) {
        next.dynamic = mark.dynamic
        if (mark.qualifier) next.dynamicQualifier = mark.qualifier
        else delete next.dynamicQualifier
        if (mark.words) next.dynamicWords = mark.words
        else delete next.dynamicWords
        if (mark.wordsFirst) next.dynamicWordsFirst = true
        else delete next.dynamicWordsFirst
        if (mark.bracketed) next.dynamicEditorial = true
        else if (mark.bracketed === false) delete next.dynamicEditorial
      } else if (next.dynamic === mark.dynamic) dropMark(next, 'dynamic')
      break
    case 'expression':
      if (on) next.expression = mark.expression
      else if (next.expression === mark.expression) dropMark(next, 'expression')
      if (!isRelativeTempo(next.expression)) delete next.tempoQualifier
      else if (on && mark.qualifier) next.tempoQualifier = mark.qualifier
      break
    case 'tempoEquation':
      if (on) next.tempoEquation = mark.equation
      else if (hasMark(next, mark)) delete next.tempoEquation
      break
    case 'dynamicQualifier':
      if (on && next.dynamic !== undefined) next.dynamicQualifier = mark.qualifier
      else if (next.dynamicQualifier === mark.qualifier) delete next.dynamicQualifier
      break
    case 'tempoQualifier':
      if (on && isRelativeTempo(next.expression)) next.tempoQualifier = mark.qualifier
      else if (next.tempoQualifier === mark.qualifier) delete next.tempoQualifier
      break
    case 'pedal':
      break
    case 'swing':
      if (on) next.swing = mark.swing
      else if (next.swing === mark.swing) dropMark(next, 'swing')
      break
    case 'twoNoteTremolo':
      if (on) next.twoNoteTremolo = mark.strokes
      else if (next.twoNoteTremolo === mark.strokes) delete next.twoNoteTremolo
      break
    case 'arpeggio':
      if (on) next.arpeggio = mark.arpeggio
      else if (next.arpeggio === mark.arpeggio) dropMark(next, 'arpeggio')
      break
    case 'upright':
      if (on) next.upright = mark.upright
      else if (next.upright === mark.upright) dropMark(next, 'upright')
      break
  }
  return Object.keys(next).length > 0 ? next : undefined
}

const marked = (n: PlacedNote, mark: MarkChoice, on: boolean): PlacedNote => {
  const { marks: _old, ...note } = n
  const marks = withMark(n.marks, mark, on)
  return marks ? { ...note, marks } : note
}

const isQualified = (marks: NoteMarks | undefined, { kind }: Pick<MarkChoice, 'kind'>): boolean =>
  kind === 'dynamicQualifier'
    ? marks?.dynamic !== undefined
    : kind !== 'tempoQualifier' || isRelativeTempo(marks?.expression)

export function markTargets(
  notes: readonly PlacedNote[],
  span: Where,
  mark: Pick<MarkChoice, 'kind'>,
) {
  const inSpan = notes.filter(isAt(span))
  const first = Math.min(...inSpan.map((n) => n.startTick))
  const startsOnFirst =
    typeof span !== 'number' &&
    'from' in span &&
    (mark.kind === 'dynamic' ||
      mark.kind === 'expression' ||
      mark.kind === 'swing' ||
      mark.kind === 'tempoEquation')
  const targets = inSpan.filter(
    (n) => isQualified(n.marks, mark) && (!startsOnFirst || n.startTick === first),
  )
  return { inSpan, targets }
}

export function markTurnsOn(
  draft: Draft,
  layer: NoteLayer,
  span: Where,
  mark: MarkChoice,
): boolean | null {
  if (mark.kind === 'pedal') return null
  const { targets } = markTargets(notesOf(draft, layer), span, mark)
  return targets.length === 0 ? null : !chordsHave(targets, mark)
}

export function markNotes(
  draft: Draft,
  layer: NoteLayer,
  span: Where,
  mark: MarkChoice,
  turnsOn?: boolean,
  voice: NoteVoice = 1,
): Draft {
  const notes = notesOf(draft, layer)
  const { inSpan, targets } = markTargets(
    voice === 1 ? notes : notes.filter((n) => (n.voice ?? 1) === voice),
    span,
    mark,
  )
  if (inSpan.length === 0) return markRest(draft, layer, span, mark, turnsOn, voice) ?? draft
  if (mark.kind === 'pedal')
    return mark.level === undefined
      ? pedalOn(draft, inSpan, span, mark.pedal, turnsOn, mark.side)
      : pedalLevelOn(draft, inSpan, span, mark.level, turnsOn)
  const on = turnsOn ?? !chordsHave(targets, mark)
  return withNotes(
    draft,
    layer,
    notes.map((n) => (targets.includes(n) ? marked(n, mark, on) : n)),
  )
}

export type RestSign = MarkChoice | 'words'

const isOfTheNote = (mark: RestSign): boolean => mark !== 'words' && mark.kind === 'articulation'

const onRests = (mark: RestSign): boolean =>
  mark === 'words' ||
  mark.kind === 'dynamic' ||
  mark.kind === 'expression' ||
  mark.kind === 'dynamicQualifier' ||
  mark.kind === 'tempoQualifier' ||
  (mark.kind === 'articulation' && FERMATAS.some((each) => each === mark.articulation))

function markRest(
  draft: Draft,
  layer: NoteLayer,
  span: Where,
  mark: MarkChoice,
  turnsOn: boolean | undefined,
  voice: NoteVoice,
): Draft | null {
  const tick = tickOf(span)
  if (tick === null || !restTaking(draft, layer, tick, mark, voice)) return null
  return restMarked(draft, layer, tick, voice, (was) =>
    withMark(was, mark, turnsOn ?? !hasMark(was, mark)),
  )
}

const tickOf = (span: Where): Tick | null =>
  typeof span === 'number' ? span : 'from' in span ? span.from : null

export function restTaking(
  draft: Draft,
  layer: NoteLayer,
  span: Where,
  mark: RestSign,
  voice: NoteVoice,
): { readonly marks: NoteMarks | undefined } | null {
  const tick = tickOf(span)
  const rest = tick === null || !onRests(mark) ? null : restAt(draft, layer, tick, voice)
  return rest &&
    !(rest.held && isOfTheNote(mark)) &&
    (mark === 'words' || isQualified(rest.marks, mark))
    ? { marks: rest.marks }
    : null
}

const isHidden = (marks: NoteMarks | undefined): boolean => marks?.hidden?.includes('rest') ?? false

interface VoiceRest {
  readonly at: Tick
  readonly voice: NoteVoice
  readonly hidden: boolean
}

function restsIn(draft: Draft, layer: NoteLayer, span: Where, inHand: NoteVoice): VoiceRest[] {
  const from = tickOf(span)
  if (from === null) return []
  const notes = notesOf(draft, layer)
  const restOf = (voice: NoteVoice) => (at: Tick) => {
    const rest = restAt(draft, layer, at, voice)
    return rest && !rest.held ? [{ at, voice, hidden: isHidden(rest.marks) }] : []
  }
  if (typeof span === 'number' || !('to' in span)) return restOf(inHand)(from)
  const bars = barsOf(draft)
  return NOTE_VOICES.flatMap((voice) => {
    const own = notes.filter((n) => voiceOf(n) === voice)
    const printed = bars.filter(
      ({ start, bar }) =>
        voice === 1 || own.some((n) => n.startTick >= start && n.startTick < start + bar.ticks),
    )
    const begun = new Set([
      from,
      ...bars.map(({ start }) => start),
      ...own.map((n) => n.startTick + n.durationTicks),
      ...draft.rests
        .filter((rest) => rest.layer === layer && voiceOf(rest) === voice)
        .map((rest) => rest.startTick),
    ])
    return [...begun]
      .filter(
        (at) =>
          at >= from &&
          at < span.to &&
          printed.some(({ start, bar }) => at >= start && at < start + bar.ticks),
      )
      .flatMap(restOf(voice))
  })
}

export function restsTurnHidden(
  draft: Draft,
  layer: NoteLayer,
  span: Where,
  inHand: NoteVoice,
): boolean | null {
  const rests = restsIn(draft, layer, span, inHand)
  return rests.length === 0 ? null : !rests.every(({ hidden }) => hidden)
}

export function hideRests(
  draft: Draft,
  layer: NoteLayer,
  span: Where,
  inHand: NoteVoice,
  turnsOn = restsTurnHidden(draft, layer, span, inHand) ?? true,
): Draft {
  return restsIn(draft, layer, span, inHand)
    .filter(({ hidden }) => hidden !== turnsOn)
    .reduce(
      (now, { at, voice }) =>
        restMarked(now, layer, at, voice, (was) => {
          const { hidden = [], ...others } = was ?? {}
          const next = turnsOn
            ? [...hidden, 'rest' as const]
            : hidden.filter((kind) => kind !== 'rest')
          const marks = next.length > 0 ? { ...others, hidden: next } : others
          return Object.keys(marks).length > 0 ? marks : undefined
        }) ?? now,
      draft,
    )
}

interface RestPlace {
  readonly held: boolean
  readonly until: Tick
  readonly marks: NoteMarks | undefined
  readonly others: readonly DraftRest[]
}

const restsSought = oncePer((_draft: Draft) => new Map<string, RestPlace | null>())

export function restAt(
  draft: Draft,
  layer: NoteLayer,
  tick: Tick,
  voice: NoteVoice,
): RestPlace | null {
  const sought = restsSought(draft)
  const place = `${layer} ${tick} ${voice}`
  const known = sought.get(place)
  if (known !== undefined) return known
  const rest = findRest(draft, layer, tick, voice)
  sought.set(place, rest)
  return rest
}

function findRest(draft: Draft, layer: NoteLayer, tick: Tick, voice: NoteVoice): RestPlace | null {
  const notes = notesOf(draft, layer).filter((n) => (n.voice ?? 1) === voice)
  if (notes.some((n) => n.startTick === tick)) return null
  const holding = notes.filter((n) => n.startTick < tick && tick < n.startTick + n.durationTicks)
  const bar = barsOf(draft).find(
    (placed) => placed.start <= tick && tick < placed.start + placed.bar.ticks,
  )
  if (!bar) return null
  const until = Math.min(
    bar.start + bar.bar.ticks,
    ...notes.filter((n) => n.startTick > tick).map((n) => n.startTick),
    ...(holding.length > 0 ? [Math.max(...holding.map((n) => n.startTick + n.durationTicks))] : []),
  )
  const here = (rest: DraftRest) =>
    rest.layer === layer && rest.startTick === tick && (rest.voice ?? 1) === voice
  return {
    held: holding.length > 0,
    until,
    marks: draft.rests.find(here)?.marks,
    others: draft.rests.filter((rest) => !here(rest)),
  }
}

export function restMarked(
  draft: Draft,
  layer: NoteLayer,
  tick: Tick,
  voice: NoteVoice,
  change: (was: NoteMarks | undefined) => NoteMarks | undefined,
): Draft | null {
  const rest = restAt(draft, layer, tick, voice)
  if (!rest) return null
  const { until, others } = rest
  const marks = change(rest.marks)
  return {
    ...draft,
    rests: marks
      ? [
          ...others,
          {
            layer,
            startTick: tick,
            durationTicks: until - tick,
            marks,
            ...voiceField(voice),
          },
        ]
      : [...others],
  }
}

export function clearArticulations(draft: Draft, layer: NoteLayer, span: Where): Draft {
  const notes = notesOf(draft, layer)
  if (!notes.some((n) => isAt(span)(n) && n.marks?.articulations)) return draft
  return withNotes(
    draft,
    layer,
    notes.map((n) =>
      isAt(span)(n)
        ? remarked(n, (marks) => {
            for (const each of n.marks?.articulations ?? []) dropMark(marks, each)
          })
        : n,
    ),
  )
}

export function hasPedal(
  draft: Pick<Draft, 'pedal'>,
  notes: readonly Pick<PlacedNote, 'startTick'>[],
  pedal: Pedal,
  side?: SidePedal,
): boolean {
  if (notes.length === 0) return false
  const first = Math.min(...notes.map((n) => n.startTick))
  return ofPedal(draft.pedal, side).some(({ tick, kind }) => tick === first && kind === pedal)
}

export function hasPedalLevel(
  draft: Pick<Draft, 'pedal'>,
  notes: readonly Pick<PlacedNote, 'startTick'>[],
  level: PedalLevel | 'full',
): boolean {
  if (notes.length === 0) return false
  const first = Math.min(...notes.map((n) => n.startTick))
  return ofPedal(draft.pedal, undefined).some(
    (event) =>
      event.tick === first &&
      event.kind !== 'up' &&
      (level === 'full' ? event.level === undefined : event.level === level),
  )
}

function pedalOn(
  draft: Draft,
  inSpan: readonly PlacedNote[],
  span: Where,
  pedal: Pedal,
  turnsOn?: boolean,
  side?: SidePedal,
): Draft {
  const first = Math.min(...inSpan.map((n) => n.startTick))
  const spans = typeof span !== 'number' && 'from' in span
  const own = side ? { pedal: side } : {}
  const placed: PedalEvent[] = [{ ...own, tick: first, kind: pedal }]
  if (spans && pedal === 'down') {
    const end = Math.max(...inSpan.map((n) => n.startTick + n.durationTicks))
    if (end > first) placed.push({ ...own, tick: end, kind: 'up' })
  }
  const there = placed.every((event) =>
    ofPedal(draft.pedal, side).some(({ tick, kind }) => tick === event.tick && kind === event.kind),
  )
  if (turnsOn === there) return draft
  const ticks = new Set(placed.map(({ tick }) => tick))
  const kept = draft.pedal.filter((event) => event.pedal !== side || !ticks.has(event.tick))
  return { ...draft, pedal: pedalLine(there ? kept : [...kept, ...placed]) }
}

function pedalLevelOn(
  draft: Draft,
  inSpan: readonly PlacedNote[],
  span: Where,
  level: PedalLevel | 'full',
  turnsOn?: boolean,
): Draft {
  const first = Math.min(...inSpan.map((n) => n.startTick))
  const pressed = (events: readonly PedalEvent[]) =>
    ofPedal(events, undefined).find(({ tick, kind }) => tick === first && kind !== 'up')
  const held = pedalSpanAt(draft.pedal, first) !== null
  const base =
    pressed(draft.pedal) || level === 'full'
      ? draft
      : held
        ? { ...draft, pedal: pedalLine([...draft.pedal, { tick: first, kind: 'change' }]) }
        : pedalOn(draft, inSpan, span, 'down')
  const at = pressed(base.pedal)
  if (!at) return draft
  const next = level === 'full' || (at.level === level && turnsOn !== true) ? undefined : level
  const { level: _old, ...event } = at
  return {
    ...base,
    pedal: pedalLine(
      base.pedal.map((each) => (each === at ? (next ? { ...event, level: next } : event) : each)),
    ),
  }
}

const sidePedals = ({ pedal }: Draft) => pedal.filter((event) => event.pedal !== undefined)

export function mergePedalLines(draft: Draft, from: Tick, to: Tick): Draft {
  const events = ofPedal(draft.pedal, undefined)
  const merged: PedalEvent[] = []
  for (const [at, event] of events.entries()) {
    const next = events[at + 1]
    const previous = merged.at(-1)
    if (event.kind === 'up' && next?.kind === 'down' && event.tick >= from && next.tick <= to)
      continue
    if (
      event.kind === 'down' &&
      previous !== undefined &&
      previous.kind !== 'up' &&
      events[at - 1]?.kind === 'up' &&
      event.tick <= to &&
      (events[at - 1]?.tick ?? -1) >= from
    ) {
      merged.push({ ...event, kind: 'change' })
      continue
    }
    merged.push(event)
  }
  return merged.length === events.length && merged.every((event, at) => event === events[at])
    ? draft
    : { ...draft, pedal: pedalLine([...merged, ...sidePedals(draft)]) }
}

export const canMergePedalLines = (draft: Draft, from: Tick, to: Tick): boolean =>
  ofPedal(draft.pedal, undefined).some(
    (event, at, events) =>
      event.kind === 'up' &&
      event.tick >= from &&
      events[at + 1]?.kind === 'down' &&
      (events[at + 1]?.tick ?? Infinity) <= to,
  )

const SPLIT_LIFT = TICKS_PER_BEAT / 4

const splitsAt = (events: readonly PedalEvent[], from: Tick, to: Tick): readonly Tick[] => {
  const changes = events
    .filter(
      (event, at) =>
        event.kind === 'change' &&
        event.tick >= from &&
        event.tick <= to &&
        event.tick - (events[at - 1]?.tick ?? -Infinity) > SPLIT_LIFT &&
        event.tick >= SPLIT_LIFT,
    )
    .map((event) => event.tick)
  if (changes.length > 0) return changes
  const before = events.filter((event) => event.tick < from).at(-1)
  const held = before !== undefined && before.kind !== 'up'
  const lifted = events.some((event) => event.tick >= from && event.tick <= from + SPLIT_LIFT)
  return held && !lifted && from - before.tick > SPLIT_LIFT ? [from] : []
}

export function splitPedalLines(draft: Draft, from: Tick, to: Tick): Draft {
  const at = splitsAt(ofPedal(draft.pedal, undefined), from, to)
  if (at.length === 0) return draft
  const kept = ofPedal(draft.pedal, undefined).flatMap((event): PedalEvent[] =>
    event.kind === 'change' && at.includes(event.tick) ? [{ ...event, kind: 'down' }] : [event],
  )
  const presses = at.flatMap((tick): PedalEvent[] =>
    kept.some((event) => event.tick === tick) ? [] : [{ tick, kind: 'down' }],
  )
  const lifts = at.map((tick): PedalEvent => ({ tick: tick - SPLIT_LIFT, kind: 'up' }))
  return { ...draft, pedal: pedalLine([...kept, ...presses, ...lifts, ...sidePedals(draft)]) }
}

export const canSplitPedalLines = (draft: Draft, from: Tick, to: Tick): boolean =>
  splitsAt(ofPedal(draft.pedal, undefined), from, to).length > 0

type Words = Pick<
  NoteMarks,
  | 'numeral'
  | 'nashville'
  | 'text'
  | 'textStyle'
  | 'textRuns'
  | 'textBox'
  | 'textErase'
  | 'textBelow'
  | 'textSystem'
  | 'figures'
>
const WORD_FIELDS = [
  'numeral',
  'nashville',
  'text',
  'textStyle',
  'textRuns',
  'textBox',
  'textErase',
  'textBelow',
  'textSystem',
  'figures',
] as const satisfies readonly (keyof Words)[]

type WordsChange = Partial<Record<keyof Words, unknown>>

function withWords(was: NoteMarks | undefined, change: WordsChange): NoteMarks | undefined {
  const next: WritableMarks = { ...was }
  for (const field of WORD_FIELDS) {
    if (!(field in change)) continue
    const value = change[field]
    if (value !== undefined) Object.assign(next, { [field]: value })
    else {
      dropMark(next, field)
      delete next[field]
    }
  }
  return Object.keys(next).length > 0 ? next : undefined
}

function wordsOnFirst(
  draft: Draft,
  layer: NoteLayer,
  span: Where,
  voice: NoteVoice,
  words: (now: NoteMarks | undefined, tick: number) => WordsChange,
): Draft {
  const notes = notesOf(draft, layer)
  const inSpan = notes.filter(isAt(span))
  if (inSpan.length === 0) {
    const tick = tickOf(span)
    if (tick === null) return draft
    return restMarked(draft, layer, tick, voice, (was) => withWords(was, words(was, tick))) ?? draft
  }
  const first = Math.min(...inSpan.map((n) => n.startTick))
  const struck = notes.filter((n) => n.startTick === first)
  const worded = struck.filter((n) => {
    const change = words(n.marks, first)
    return WORD_FIELDS.some((field) => field in change && n.marks?.[field] !== undefined)
  })
  const own = struck.filter((n) => voiceOf(n) === voice)
  const bearers = [worded, own].find((each) => each.length > 0) ?? struck
  const change = words(bearers[0]?.marks, first)
  return withNotes(
    draft,
    layer,
    notes.map((n) => {
      if (!bearers.includes(n)) return n
      const { marks, ...note } = n
      const next = withWords(marks, change)
      return next ? { ...note, marks: next } : note
    }),
  )
}

export const setText = (
  draft: Draft,
  layer: NoteLayer,
  span: Where,
  text: string,
  voice: NoteVoice,
  runs?: readonly TextRun[] | null,
) =>
  wordsOnFirst(draft, layer, span, voice, (now) =>
    text.trim() === ''
      ? {
          text: undefined,
          textStyle: undefined,
          textRuns: undefined,
          textBox: undefined,
          textErase: undefined,
          textBelow: undefined,
          textSystem: undefined,
        }
      : {
          text: text.trim(),
          textStyle: now?.textStyle,
          textRuns:
            runs === undefined
              ? runsAfterTyping(now?.text ?? '', text.trim(), now?.textRuns)
              : (runs ?? undefined),
          textBox: now?.textBox,
          textErase: now?.textErase,
          textBelow: now?.textBelow,
          textSystem: now?.textSystem,
        },
  )

export const toggleTextBox = (draft: Draft, layer: NoteLayer, span: Where, voice: NoteVoice) =>
  wordsOnFirst(draft, layer, span, voice, (now) =>
    now?.text ? { textBox: now.textBox ? undefined : true } : {},
  )

export type TextFlag = 'textErase' | 'textBelow'

export const toggleTextFlag = (
  draft: Draft,
  layer: NoteLayer,
  span: Where,
  flag: TextFlag,
  voice: NoteVoice,
) =>
  wordsOnFirst(draft, layer, span, voice, (now) =>
    now?.text ? { [flag]: now[flag] ? undefined : true } : {},
  )

const lettersOf = (text: string): Letters => ({ from: 0, to: text.length })

export const characterFlagsOf = (
  marks: NoteMarks | undefined,
  styles: TextStyles | undefined,
): ReadonlySet<CharacterFlag> =>
  flagsOfLetters({ ...marks, text: marks?.text ?? '' }, lettersOf(marks?.text ?? ''), [styles])

export const toggleCharacterFlag = (
  draft: Draft,
  layer: NoteLayer,
  span: Where,
  flag: CharacterFlag,
  voice: NoteVoice,
) =>
  wordsOnFirst(draft, layer, span, voice, (now) =>
    now?.text
      ? {
          textRuns: withLetterFlag({ ...now, text: now.text }, lettersOf(now.text), flag, [
            draft.styles,
          ]),
        }
      : {},
  )

export const setParagraphStyle = (
  draft: Draft,
  layer: NoteLayer,
  span: Where,
  style: string,
  voice: NoteVoice,
) =>
  wordsOnFirst(draft, layer, span, voice, (now) =>
    now?.text ? { textStyle: style === DEFAULT_TEXT ? undefined : style } : {},
  )

export const toggleTextSystem = (draft: Draft, layer: NoteLayer, span: Where, voice: NoteVoice) =>
  wordsOnFirst(draft, layer, span, voice, (now) =>
    now?.text ? { textSystem: now.textSystem ? undefined : true } : {},
  )

export const setFigures = (
  draft: Draft,
  layer: NoteLayer,
  span: Where,
  text: string,
  voice: NoteVoice,
  until?: Tick,
) =>
  wordsOnFirst(draft, layer, span, voice, (_now, tick) => {
    const typed = text.trim()
    if (typed === '') return { figures: undefined }
    const lasts =
      notesOf(draft, layer).find((n) => n.startTick === tick && voiceOf(n) === voice)
        ?.durationTicks ?? 0
    return {
      figures:
        until !== undefined && until > tick
          ? figuresResolving(typed, until - tick, lasts, draft.meter)
          : typed,
    }
  })

export const toggleNumeral = (draft: Draft, layer: NoteLayer, span: Where, voice: NoteVoice) =>
  wordsOnFirst(draft, layer, span, voice, (now, tick) => {
    if (now?.numeral) return { numeral: undefined }
    const chord = chordAt(draft, tick)
    const numeral = chord ? numeralOf(chord, keyAt(draft, tick)) : null
    return numeral ? { numeral: numeralText(numeral) } : {}
  })

export const toggleNashville = (draft: Draft, layer: NoteLayer, span: Where, voice: NoteVoice) =>
  wordsOnFirst(draft, layer, span, voice, (now, tick) => {
    if (now?.nashville) return { nashville: undefined }
    const chord = chordAt(draft, tick)
    return chord ? { nashville: nashvilleNumber(chord, keyAt(draft, tick)) } : {}
  })
