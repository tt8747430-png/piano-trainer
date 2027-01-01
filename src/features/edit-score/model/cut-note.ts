import type { NoteMarks, Tick } from '@piano/music'
import type { PlacedNote } from '@piano/music/arrangement'

const HELD_MARKS = [
  'quarter',
  'microtone',
  'natural',
  'head',
  'cue',
  'slash',
  'stem',
  'uncautioned',
] as const satisfies readonly (keyof NoteMarks)[]

export function cutNote(n: PlacedNote, at: Tick): PlacedNote[] {
  const end = n.startTick + n.durationTicks
  if (at <= n.startTick || at >= end) return [n]
  const held = Object.fromEntries(
    HELD_MARKS.flatMap((key) => (n.marks?.[key] === undefined ? [] : [[key, n.marks[key]]])),
  )
  const { marks: _marks, lyrics: _lyrics, finger: _finger, ...plain } = n
  return [
    { ...n, durationTicks: at - n.startTick },
    {
      ...plain,
      startTick: at,
      durationTicks: end - at,
      ...(Object.keys(held).length > 0 ? { marks: held } : {}),
    },
  ]
}
