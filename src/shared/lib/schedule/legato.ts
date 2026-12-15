import type { NoteHand } from '@/shared/lib/arrangement'
import type { NoteMarks, Tick } from '@/shared/lib/music'

export const partOf = ({ hand, staff }: { readonly hand: NoteHand; readonly staff?: number }) =>
  `${hand} ${staff ?? ''}`

export function joinedNotes(
  notes: readonly {
    readonly startTick: Tick
    readonly hand: NoteHand
    readonly staff?: number
    readonly marks?: NoteMarks
  }[],
): Set<number> {
  const joined = new Set<number>()
  const hands = new Map<string, number[]>()
  notes.forEach((note, index) => {
    const part = partOf(note)
    hands.set(part, [...(hands.get(part) ?? []), index])
  })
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
