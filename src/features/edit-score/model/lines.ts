import type { PlacedNote } from '@piano/music/arrangement'
import { isOneOf } from '@piano/ui/lib'
import {
  BRACKET_LINES,
  NOTE_LINE_LOOKS,
  voiceOf,
  type BracketLine,
  type HairpinForm,
  type NoteLineLook,
  type NoteMarks,
  type NoteVoice,
  type Tick,
  OCTAVE_LINES,
} from '@piano/music'
import { type Draft, type DraftSpan, type NoteLayer, barAt } from '@/entities/piece'
import { hairpinOver, isPlainSlur, slurOver, spansOn, withSpans } from './spans'
import { selectionSpan } from './caret-moves'
import { backFrom, notesOf, withNotes } from './notes'
import type { WritableMarks } from './note-marks'
import type { EditorState, TickSpan } from './state'
export type Line =
  | 'slur'
  | 'cresc'
  | 'dim'
  | 'messa'
  | 'messaDown'
  | '8va'
  | '8vb'
  | '15ma'
  | '15mb'
  | '22ma'
  | '22mb'
  | 'bracket'
  | 'bracket-dashed'
  | 'bracket-dotted'
  | 'bracket-start'
  | 'bracket-end'
  | 'line'
  | 'line-dashed'
  | 'line-arrow'
  | 'line-dashed-arrow'
  | 'line-wavy'
  | 'line-thick'
  | 'line-widening'
  | 'line-narrowing'
  | 'trill-line'
  | GlissLine
  | NoteLine

const GLISSANDOS = { gliss: 'straight', 'gliss-wavy': 'wavy' } as const
type GlissLine = keyof typeof GLISSANDOS
const isGliss = (line: Line): line is GlissLine => line in GLISSANDOS

type NoteLine = 'noteLine' | `noteLine-${Exclude<NoteLineLook, 'solid'>}`

export const noteLineLook = (line: Line): NoteLineLook | null =>
  line === 'noteLine'
    ? 'solid'
    : (NOTE_LINE_LOOKS.find((look) => line === `noteLine-${look}`) ?? null)

const isOctave = isOneOf(OCTAVE_LINES)
const isBracket = (line: Line): line is BracketLine =>
  BRACKET_LINES.some((bracket) => bracket === line)

export function lineSpan(state: EditorState): TickSpan {
  if (state.selection) return selectionSpan(state.selection)
  const bar = barAt(state.draft, state.caret)
  return { from: state.caret, to: bar.start + bar.bar.ticks }
}

function reach(notes: readonly PlacedNote[], { from, to }: TickSpan) {
  const onsets = notes.map((n) => n.startTick).filter((at) => at >= from && at < to)
  if (onsets.length === 0) return null
  const first = Math.min(...onsets)
  const last = Math.max(...onsets)
  if (last > first) return { first, last }
  const next = notes.find((n) => n.startTick > first)?.startTick
  return { first, last: next ?? first }
}

function drawn(
  draft: Draft,
  layer: NoteLayer,
  first: Tick,
  last: Tick,
  line: Line,
  voice?: NoteVoice,
): boolean {
  const notes = notesOf(draft, layer)
  const at = (tick: Tick) => notes.filter((n) => n.startTick === tick)
  const voices = at(first).map(voiceOf)
  const own = voice !== undefined && voices.includes(voice) ? voice : (voices[0] ?? 1)
  const spans = spansOn(draft, layer).filter((span) => voiceOf(span) === own)
  const hairpin = (form: HairpinForm, from: (tick: Tick) => boolean, to: (tick: Tick) => boolean) =>
    spans.some(
      (span) => span.kind === 'hairpin' && span.form === form && from(span.from) && to(span.to),
    )
  switch (line) {
    case 'slur':
      return spans.some((span) => isPlainSlur(span) && span.from === first && span.to === last)
    case 'cresc':
    case 'dim':
      return hairpin(
        line,
        (from) => from === first,
        (to) => to === last,
      )
    case 'messa':
    case 'messaDown': {
      const [opens, turns] = SWELLS[line]
      return (
        hairpin(
          opens,
          (from) => from === first,
          (to) => to > first && to < last,
        ) &&
        hairpin(
          turns,
          (from) => from > first && from < last,
          (to) => to === last,
        )
      )
    }
    case 'gliss':
    case 'gliss-wavy':
      return at(first).some((n) => n.marks?.glissando === GLISSANDOS[line])
    case 'bracket':
    case 'bracket-dashed':
    case 'bracket-dotted':
    case 'bracket-start':
    case 'bracket-end':
    case 'line':
    case 'line-dashed':
    case 'line-arrow':
    case 'line-dashed-arrow':
    case 'line-wavy':
    case 'line-thick':
    case 'line-widening':
    case 'line-narrowing':
    case 'trill-line':
      return notes
        .filter((n) => n.startTick >= first && n.startTick <= last)
        .every((n) => n.marks?.bracket === line)
    default:
      return notes
        .filter((n) => n.startTick >= first && n.startTick <= last)
        .every((n) => n.marks?.octave === line)
  }
}

function lineMarks(
  marks: NoteMarks | undefined,
  line: Line,
  place: 'first' | 'inside' | 'last',
  on: boolean,
): NoteMarks | undefined {
  const next: WritableMarks = { ...marks }
  if (isGliss(line)) {
    if (place !== 'last') delete next.glissando
    if (on && place === 'first') next.glissando = GLISSANDOS[line]
  } else if (isBracket(line)) {
    delete next.bracket
    if (on) next.bracket = line
    if (!on || place !== 'first' || line === 'trill-line') {
      delete next.lineWords
      delete next.lineWordsAt
    }
  } else if (isOctave(line)) {
    delete next.octave
    if (on) next.octave = line
  }
  return Object.keys(next).length > 0 ? next : undefined
}

const isSwell = (line: Line): line is keyof typeof SWELLS => line in SWELLS

const SWELLS = { messa: ['cresc', 'dim'], messaDown: ['dim', 'cresc'] } as const

function swellOver(
  draft: Draft,
  layer: NoteLayer,
  span: TickSpan,
  swell: keyof typeof SWELLS,
  set?: boolean,
): Draft {
  const onsets = [...new Set(notesOf(draft, layer).map((n) => n.startTick))].filter(
    (at) => at >= span.from && at < span.to,
  )
  const first = onsets[0]
  const last = onsets.at(-1)
  const middle = onsets[Math.floor(onsets.length / 2)]
  if (onsets.length < 3 || first === undefined || last === undefined || middle === undefined)
    return draft
  const [opens, turns] = SWELLS[swell]
  const already = drawn(draft, layer, first, last, swell)
  if (set === already) return draft
  if (already) return lineOver(draft, layer, { from: first, to: last + 1 }, opens, false)
  const swelled = lineOver(draft, layer, { from: first, to: middle + 1 }, opens, true)
  return lineOver(swelled, layer, { from: middle, to: last + 1 }, turns, true)
}

export function lineOver(
  draft: Draft,
  layer: NoteLayer,
  span: TickSpan,
  line: Line,
  set?: boolean,
): Draft {
  if (noteLineLook(line)) return draft
  if (isSwell(line)) return swellOver(draft, layer, span, line, set)
  const notes = notesOf(draft, layer)
  const ends = reach(notes, span)
  if (!ends) return draft
  const { first, last } = ends
  const already = drawn(draft, layer, first, last, line)
  if (set === already) return draft
  const on = !already
  if (line === 'slur' || line === 'cresc' || line === 'dim')
    return first === last ? draft : spanOver(draft, layer, first, last, line, on)
  return withNotes(
    draft,
    layer,
    notes.map((n) => {
      if (n.startTick < first || n.startTick > last) return n
      const place =
        n.startTick === first ? 'first' : n.startTick === last ? 'last' : ('inside' as const)
      if (first === last && !isOctave(line) && !isBracket(line)) return n
      const { marks: _old, ...note } = n
      const marks = lineMarks(n.marks, line, place, on)
      return marks ? { ...note, marks } : note
    }),
  )
}

function spanOver(
  draft: Draft,
  layer: NoteLayer,
  first: Tick,
  last: Tick,
  line: 'slur' | 'cresc' | 'dim',
  on: boolean,
): Draft {
  const voice = notesOf(draft, layer).find((n) => n.startTick === first)?.voice
  const same = (span: DraftSpan) =>
    span.layer === layer &&
    !span.ossia &&
    (line === 'slur' ? isPlainSlur(span) : span.kind === 'hairpin') &&
    span.from === first &&
    voiceOf(span) === (voice ?? 1)
  if (!on)
    return withSpans(
      draft,
      draft.spans.filter((span) => !(same(span) && span.to === last)),
    )
  const added =
    line === 'slur'
      ? slurOver(draft, layer, first, last, voice)
      : hairpinOver(layer, first, last, line, voice)
  return withSpans(draft, [...draft.spans.filter((span) => !same(span)), added])
}

export const GROWING_LINES: readonly Line[] = [
  'slur',
  'cresc',
  'dim',
  '8va',
  '8vb',
  '15ma',
  '15mb',
  '22ma',
  '22mb',
  ...BRACKET_LINES,
]

export function growFrom(state: EditorState): Tick | null {
  if (state.layer === 'chords' || state.selection) return null
  const notes = notesOf(state.draft, state.layer)
  if (reach(notes, lineSpan(state))) return null
  return backFrom(state.draft, state.layer, state.caret)
}

export function lineDrawn(state: EditorState, line: Line): boolean | null {
  if (state.layer === 'chords') return null
  const { growing } = state
  if (growing && growing.layer === state.layer && growing.line === line) return true
  const notes = notesOf(state.draft, state.layer)
  const ends = reach(notes, lineSpan(state))
  if (!ends) return GROWING_LINES.includes(line) && growFrom(state) !== null ? false : null
  if (ends.first === ends.last && !isOctave(line) && !isBracket(line)) return null
  if (isSwell(line)) {
    const inside = notes.filter((n) => n.startTick >= ends.first && n.startTick <= ends.last)
    if (new Set(inside.map((n) => n.startTick)).size < 3) return null
  }
  return drawn(state.draft, state.layer, ends.first, ends.last, line, state.voice)
}
