import {
  keyMovedTo,
  midi,
  onThePiano,
  transposeNote,
  transposition,
  writtenKey,
  type Key,
  type Midi,
  type NoteMarks,
  type SpelledNote,
  type Tick,
} from '@piano/music'

export interface KeyMove {
  readonly from: SpelledNote
  readonly to: SpelledNote
}

interface Pitched {
  readonly midi: Midi
  readonly spelled: SpelledNote
}

interface MovedNote extends Pitched {
  readonly startTick: Tick
  readonly marks?: NoteMarks
}

export interface MovedKey {
  readonly key: Key
  readonly move: KeyMove
}

export function keyMoved(own: Key, opening: KeyMove): MovedKey {
  const tonic = transposeNote(own.tonic, opening.from, opening.to)
  const key = writtenKey(keyMovedTo(own, tonic))
  return { key, move: { from: own.tonic, to: own.open ? tonic : key.tonic } }
}

const moved = <N extends Pitched>(n: N, { from, to }: KeyMove): N => ({
  ...n,
  midi: midi(n.midi + transposition(from, to)),
  spelled: transposeNote(n.spelled, from, to, 2),
})

export const notesMoved = <N extends MovedNote>(
  notes: readonly N[],
  moveAt: (tick: Tick) => KeyMove,
): N[] =>
  notes.map((n) => {
    const move = moveAt(n.startTick)
    const grace = n.marks?.grace?.map((each) => {
      const placed = moved(each, move)
      return { ...placed, midi: onThePiano(placed.midi) }
    })
    return grace ? { ...moved(n, move), marks: { ...n.marks, grace } } : moved(n, move)
  })
