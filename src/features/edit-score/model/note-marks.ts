import type { PlacedNote } from '@piano/music/arrangement'
import {
  ARTICULATIONS,
  FERMATAS,
  offsetsWith,
  voiceOf,
  type Meter,
  type NoteMarks,
  type TupletRatio,
} from '@piano/music'
import { ratioWindow } from '@piano/music/notation'

export type WritableMarks = { -readonly [K in keyof NoteMarks]: NoteMarks[K] }

export function changedMarks(
  was: NoteMarks | undefined,
  change: (marks: WritableMarks) => void,
): NoteMarks | undefined {
  const marks: WritableMarks = { ...was }
  change(marks)
  return Object.keys(marks).length > 0 ? marks : undefined
}

type MarkField = keyof NoteMarks

export const MARK_FIELDS = [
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
] as const satisfies readonly MarkField[]

const DETAILS: Partial<Record<MarkField, readonly MarkField[]>> = {
  dynamic: [
    'dynamicQualifier',
    'dynamicWords',
    'dynamicWordsFirst',
    'dynamicEditorial',
    'dynamicVoice',
  ],
  expression: ['tempoQualifier', 'finalSpeed'],
  ornament: ['trillAccidental', 'trillUpper'],
  bracket: ['lineWords', 'lineWordsAt'],
  text: ['textStyle', 'textRuns', 'textBox', 'textErase', 'textBelow', 'textSystem'],
}

const fieldsOf = (kind: string): readonly MarkField[] => {
  const field = MARK_FIELDS.find((each) => each === kind)
  return field ? [field, ...(DETAILS[field] ?? [])] : []
}

const articulationOf = (kind: string) => ARTICULATIONS.find((each) => each === kind)

const isFermata = (kind: string) => FERMATAS.some((each) => each === kind)

export function holdsMark(marks: NoteMarks | undefined, kind: string): boolean {
  const articulation = articulationOf(kind)
  if (articulation) return marks?.articulations?.includes(articulation) === true
  const [field] = fieldsOf(kind)
  return field !== undefined && marks?.[field] !== undefined
}

export function dropMark(marks: WritableMarks, kind: string) {
  for (const field of fieldsOf(kind)) delete marks[field]
  const articulations = marks.articulations?.filter((each) => each !== kind) ?? []
  if (articulations.length > 0) marks.articulations = articulations
  else {
    delete marks.articulations
    delete marks.articSide
  }
  if (isFermata(kind)) delete marks.fermataHold
  for (const set of ['hidden', 'answers'] as const) {
    const kept = marks[set]?.filter((each) => each !== kind) ?? []
    if (kept.length > 0) marks[set] = kept
    else delete marks[set]
  }
  const offset = offsetsWith(marks.offset, kind, null)
  if (offset) marks.offset = offset
  else delete marks.offset
}

export function copyField<K extends MarkField>(from: NoteMarks, to: WritableMarks, field: K) {
  if (from[field] !== undefined) to[field] = from[field]
}

export function copyMarkTo(marks: WritableMarks, from: NoteMarks, kind: string) {
  const side = marks.articSide
  dropMark(marks, kind)
  for (const field of fieldsOf(kind)) copyField(from, marks, field)
  const articulation = articulationOf(kind)
  if (articulation) {
    marks.articulations = [...(marks.articulations ?? []), articulation]
    const sided = side ?? from.articSide
    if (sided) marks.articSide = sided
  }
  if (isFermata(kind)) copyField(from, marks, 'fermataHold')
  for (const set of ['hidden', 'answers'] as const)
    if (from[set]?.includes(kind)) marks[set] = [...(marks[set] ?? []), kind]
  const at = from.offset?.[kind]
  if (at) marks.offset = { ...marks.offset, [kind]: at }
}

export function remarked(n: PlacedNote, change: (marks: WritableMarks) => void): PlacedNote {
  const marks = changedMarks(n.marks, change)
  const { marks: _old, ...note } = n
  return marks ? { ...note, marks } : note
}

export const withNoteMark = <K extends keyof NoteMarks>(
  n: PlacedNote,
  key: K,
  value: NoteMarks[K] | null,
): PlacedNote =>
  remarked(n, (marks) => {
    if (value === null || value === undefined) delete marks[key]
    else marks[key] = value
  })

export function ratiosCarried(
  meter: Meter,
  notes: readonly PlacedNote[],
  moved: ReadonlyMap<PlacedNote, PlacedNote>,
  by = 1,
): PlacedNote[] {
  const placed = (n: PlacedNote) => moved.get(n) ?? n
  const anchors = new Map<PlacedNote, TupletRatio | null>()
  for (const owner of notes) {
    const ratio = owner.marks?.ratio
    if (!ratio) continue
    const window = ratioWindow(ratio, meter)
    const group = window
      ? notes.filter(
          (n) =>
            voiceOf(n) === voiceOf(owner) &&
            n.startTick >= owner.startTick &&
            n.startTick < owner.startTick + window.ticks,
        )
      : [owner]
    if (!group.some((n) => moved.has(n))) continue
    if (!anchors.has(placed(owner))) anchors.set(placed(owner), null)
    const scaled = { ...ratio, unit: ratio.unit / by }
    if (ratioWindow(scaled, meter) === null) continue
    const first = Math.min(...group.map((n) => placed(n).startTick))
    for (const n of group) if (placed(n).startTick === first) anchors.set(placed(n), scaled)
  }
  return notes.map((n) => {
    const note = placed(n)
    const ratio = anchors.get(note)
    return ratio === undefined ? note : withNoteMark(note, 'ratio', ratio)
  })
}
