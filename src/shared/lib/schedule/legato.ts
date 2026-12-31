import type { NoteHand } from '@piano/music/arrangement'
import {
  endPartOf,
  endVoiceOf,
  samePart,
  voiceOf,
  type NoteMarks,
  type PlacedSpan,
  type Tick,
} from '@piano/music'

export const partOf = ({ hand, staff }: { readonly hand: NoteHand; readonly staff?: number }) =>
  `${hand} ${staff ?? ''}`

interface Joinable {
  readonly startTick: Tick
  readonly hand: NoteHand
  readonly staff?: number
  readonly voice?: number
  readonly marks?: NoteMarks
}

export function joinedNotes(
  notes: readonly Joinable[],
  spans: readonly PlacedSpan[] = [],
): Set<number> {
  const joined = new Set<number>()
  const slurs = spans.filter((span) => span.kind === 'slur' && span.to > span.from)
  notes.forEach((note, index) => {
    if (
      slurs.some(
        (slur) =>
          (samePart(slur, note) &&
            voiceOf(slur) === (note.voice ?? 1) &&
            note.startTick >= slur.from &&
            note.startTick < slur.to) ||
          (samePart(endPartOf(slur), note) &&
            endVoiceOf(slur) === (note.voice ?? 1) &&
            note.startTick > slur.from &&
            note.startTick <= slur.to),
      )
    )
      joined.add(index)
  })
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
    let legato = false
    for (const [, struck] of [...onsets].sort(([a], [b]) => a - b)) {
      const marks = struck.map((index) => notes[index]?.marks)
      if (marks.some((each) => each?.expression === 'legato')) legato = true
      if (marks.some((each) => each?.expression === 'leggiero')) legato = false
      if (legato) for (const index of struck) joined.add(index)
    }
  }
  return joined
}
