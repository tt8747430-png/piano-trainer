import { BRACKET_LINES, type BracketLine, type NoteMarks, type Tick } from '@/shared/lib/music'
import type { Draft, DraftNote, NoteLayer } from './draft'
import { selectionSpan } from './caret-moves'
import { backFrom, notesOf, withNotes } from './notes'
import type { WritableMarks } from './note-marks'
import type { EditorState, TickSpan } from './state'
import { barAt } from './timeline'

export const LINES = [
  'slur',
  'cresc',
  'dim',
  'messa',
  'messaDown',
  '8va',
  '8vb',
  '15ma',
  '15mb',
  '22ma',
  '22mb',
  'bracket',
  'bracket-dashed',
  'bracket-dotted',
  'line',
  'line-dashed',
  'line-arrow',
  'line-dashed-arrow',
  'line-wavy',
  'trill-line',
  'gliss',
] as const
export type Line = (typeof LINES)[number]

const OCTAVES = ['8va', '8vb', '15ma', '15mb', '22ma', '22mb'] as const
type OctaveLineChoice = (typeof OCTAVES)[number]
const isOctave = (line: Line): line is OctaveLineChoice => OCTAVES.some((octave) => octave === line)
const isBracket = (line: Line): line is BracketLine =>
  BRACKET_LINES.some((bracket) => bracket === line)

export function lineSpan(state: EditorState): TickSpan {
  if (state.selection) return selectionSpan(state.selection)
  const bar = barAt(state.draft, state.caret)
  return { from: state.caret, to: bar.start + bar.bar.ticks }
}

function reach(notes: readonly DraftNote[], { from, to }: TickSpan) {
  const onsets = notes.map((n) => n.startTick).filter((at) => at >= from && at < to)
  if (onsets.length === 0) return null
  const first = Math.min(...onsets)
  const last = Math.max(...onsets)
  if (last > first) return { first, last }
  const next = notes.find((n) => n.startTick > first)?.startTick
  return { first, last: next ?? first }
}

function drawn(notes: readonly DraftNote[], first: Tick, last: Tick, line: Line): boolean {
  const at = (tick: Tick) => notes.filter((n) => n.startTick === tick)
  switch (line) {
    case 'slur':
      return at(first).some((n) => n.marks?.slurStart) && at(last).some((n) => n.marks?.slurEnd)
    case 'cresc':
    case 'dim':
      return (
        at(first).some((n) => n.marks?.hairpin === line) &&
        at(last).some((n) => n.marks?.hairpin !== undefined)
      )
    case 'messa':
    case 'messaDown': {
      const [opens, turns] = SWELLS[line]
      return (
        at(first).some((n) => n.marks?.hairpin === opens) &&
        notes.some((n) => n.startTick > first && n.startTick < last && n.marks?.hairpin === turns)
      )
    }
    case 'gliss':
      return at(first).some((n) => n.marks?.glissando)
    case 'bracket':
    case 'bracket-dashed':
    case 'bracket-dotted':
    case 'line':
    case 'line-dashed':
    case 'line-arrow':
    case 'line-dashed-arrow':
    case 'line-wavy':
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
  if (line === 'slur') {
    if (place !== 'last') delete next.slurStart
    if (place !== 'first') delete next.slurEnd
    if (on && place === 'first') next.slurStart = true
    if (on && place === 'last') next.slurEnd = true
  } else if (line === 'cresc' || line === 'dim') {
    const startsNext = place === 'last' && next.hairpin !== undefined && next.hairpin !== 'end'
    if (!startsNext) delete next.hairpin
    if (on && place === 'first') next.hairpin = line
    if (on && place === 'last' && !startsNext) next.hairpin = 'end'
  } else if (line === 'gliss') {
    if (place !== 'last') delete next.glissando
    if (on && place === 'first') next.glissando = true
  } else if (isBracket(line)) {
    delete next.bracket
    if (on) next.bracket = line
  } else if (isOctave(line)) {
    delete next.octave
    if (on) next.octave = line
  }
  return Object.keys(next).length > 0 ? next : undefined
}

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
  const already = drawn(notesOf(draft, layer), first, last, swell)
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
  if (line === 'messa' || line === 'messaDown') return swellOver(draft, layer, span, line, set)
  const notes = notesOf(draft, layer)
  const ends = reach(notes, span)
  if (!ends) return draft
  const { first, last } = ends
  const already = drawn(notes, first, last, line)
  if (set === already) return draft
  const on = !already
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
  return drawn(notes, ends.first, ends.last, line)
}
