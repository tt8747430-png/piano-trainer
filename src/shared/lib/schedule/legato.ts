import type { NoteHand } from '@piano/music/arrangement'
import {
  endPartOf,
  endVoiceOf,
  partitionPoint,
  voiceOf,
  type Expression,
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

const voiceLine = ({ hand, staff }: Pick<Joinable, 'hand' | 'staff'>, voice: number) =>
  `${hand} ${hand === 'staff' ? (staff ?? 0) : ''} ${voice}`

function grouped<Item, Key>(items: readonly Item[], keyOf: (item: Item) => Key): Map<Key, Item[]> {
  const groups = new Map<Key, Item[]>()
  for (const item of items) {
    const key = keyOf(item)
    const group = groups.get(key)
    if (group) group.push(item)
    else groups.set(key, [item])
  }
  return groups
}

export function joinedNotes(
  notes: readonly Joinable[],
  spans: readonly PlacedSpan[] = [],
): Set<number> {
  const joined = new Set<number>()
  const inTime = notes
    .map((note, index) => ({ note, index, tick: note.startTick }))
    .sort((a, b) => a.tick - b.tick)
  const voices = grouped(inTime, ({ note }) => voiceLine(note, note.voice ?? 1))
  for (const slur of spans) {
    if (slur.kind !== 'slur' || slur.to <= slur.from) continue
    const begun = voices.get(voiceLine(slur, voiceOf(slur))) ?? []
    const ended = voices.get(voiceLine(endPartOf(slur), endVoiceOf(slur))) ?? []
    const under = [
      ...begun.slice(
        partitionPoint(begun, ({ tick }) => tick < slur.from),
        partitionPoint(begun, ({ tick }) => tick < slur.to),
      ),
      ...ended.slice(
        partitionPoint(ended, ({ tick }) => tick <= slur.from),
        partitionPoint(ended, ({ tick }) => tick <= slur.to),
      ),
    ]
    for (const { index } of under) joined.add(index)
  }
  for (const part of grouped(inTime, ({ note }) => partOf(note)).values()) {
    let legato = false
    for (const struck of grouped(part, ({ tick }) => tick).values()) {
      const says = (expression: Expression) =>
        struck.some(({ note }) => note.marks?.expression === expression)
      if (says('legato')) legato = true
      if (says('leggiero')) legato = false
      if (legato) for (const { index } of struck) joined.add(index)
    }
  }
  return joined
}
