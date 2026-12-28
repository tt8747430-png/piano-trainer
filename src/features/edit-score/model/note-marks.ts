import { voiceOf, type Meter, type NoteMarks, type TupletRatio } from '@piano/music'
import { ratioWindow } from '@piano/music/notation'
import { type DraftNote } from '@/entities/piece'

export const DYNAMIC_MARKS = [
  'dynamic',
  'dynamicQualifier',
  'dynamicWords',
  'dynamicEditorial',
  'dynamicLinked',
  'dynamicVoice',
] as const satisfies readonly (keyof NoteMarks)[]

export const WORD_MARKS = [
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
] as const satisfies readonly (keyof NoteMarks)[]

const OF_THE_BEAT = new Set<string>([...DYNAMIC_MARKS, ...WORD_MARKS, 'swing'])

export function beatMarks(all: readonly (NoteMarks | undefined)[]): NoteMarks | undefined {
  const kept = all.flatMap((marks) =>
    Object.entries(marks ?? {}).filter(([kind]) => OF_THE_BEAT.has(kind)),
  )
  return kept.length > 0 ? Object.fromEntries(kept) : undefined
}

export type WritableMarks = { -readonly [K in keyof NoteMarks]: NoteMarks[K] }

export function remarked(n: DraftNote, change: (marks: WritableMarks) => void): DraftNote {
  const marks: WritableMarks = { ...n.marks }
  change(marks)
  const { marks: _old, ...note } = n
  return Object.keys(marks).length > 0 ? { ...note, marks } : note
}

export const withNoteMark = <K extends keyof NoteMarks>(
  n: DraftNote,
  key: K,
  value: NoteMarks[K] | null,
): DraftNote =>
  remarked(n, (marks) => {
    if (value === null || value === undefined) delete marks[key]
    else marks[key] = value
  })

export function ratiosCarried(
  meter: Meter,
  notes: readonly DraftNote[],
  moved: ReadonlyMap<DraftNote, DraftNote>,
  by = 1,
): DraftNote[] {
  const placed = (n: DraftNote) => moved.get(n) ?? n
  const anchors = new Map<DraftNote, TupletRatio | null>()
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
