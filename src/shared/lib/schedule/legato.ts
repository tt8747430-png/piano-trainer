import type { NoteHand } from '@/shared/lib/arrangement'
import type { NoteMarks, Tick } from '@/shared/lib/music'

export function joinedNotes(
  notes: readonly {
    readonly startTick: Tick
    readonly hand: NoteHand
    readonly marks?: NoteMarks
  }[],
): Set<number> {
  const joined = new Set<number>()
  const hands = new Map<NoteHand, number[]>()
  notes.forEach((note, index) => hands.set(note.hand, [...(hands.get(note.hand) ?? []), index]))
  for (const indexes of hands.values()) {
    const onsets = new Map<Tick, number[]>()
    for (const index of indexes) {
      const tick = notes[index]?.startTick ?? 0
      onsets.set(tick, [...(onsets.get(tick) ?? []), index])
    }
    let slur = false
    let legato = false
    for (const [, struck] of [...onsets].sort(([a], [b]) => a - b)) {
      const marks = struck.map((index) => notes[index]?.marks)
      if (marks.some((each) => each?.expression === 'legato')) legato = true
      if (marks.some((each) => each?.expression === 'leggiero')) legato = false
      const starts = marks.some((each) => each?.slurStart)
      if (starts) slur = true
      if (slur || legato) for (const index of struck) joined.add(index)
      if (!starts && marks.some((each) => each?.slurEnd)) slur = false
    }
  }
  return joined
}
