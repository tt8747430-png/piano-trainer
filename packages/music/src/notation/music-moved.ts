import type { PartOffsets, PartPlace, PedalEvent, Tick } from '@piano/music'
import { pedalMarkOf } from './ids'
import { noteRef, pedalRef, type Moves } from './moves'
import type { TimedMusic, TimedNote } from './types'

const layerOf = (note: Pick<TimedNote, 'hand' | 'staff'>): string =>
  note.hand === 'staff' ? `staff${note.staff ?? 0}` : note.hand

function movedParts(
  own: PartOffsets | undefined,
  local: PartOffsets | undefined,
): PartOffsets | undefined {
  return local ? { ...own, ...local } : own
}

function noteMoved(note: TimedNote, moves: Moves, from: Tick): TimedNote {
  const local = moves[noteRef(layerOf(note), note.startTick + from)]
  if (!local) return note
  const offset = movedParts(note.marks?.offset, local)
  return { ...note, marks: { ...note.marks, ...(offset ? { offset } : {}) } }
}

function spanMoved<
  Placed extends PartPlace & { readonly from: Tick; readonly offset?: PartOffsets },
>(span: Placed, moves: Moves, from: Tick): Placed {
  const local = moves[noteRef(layerOf(span), span.from + from)]
  if (!local) return span
  const offset = movedParts(span.offset, local)
  return offset ? { ...span, offset } : span
}

function pedalMoved(event: PedalEvent, moves: Moves, from: Tick): PedalEvent {
  const local = moves[pedalRef(event.tick + from)]?.[pedalMarkOf(event.pedal)]
  return local ? { ...event, offset: local } : event
}

export function musicMoved(
  music: TimedMusic,
  moves: Moves | undefined,
  from: Tick = 0,
): TimedMusic {
  if (!moves || Object.keys(moves).length === 0) return music
  return {
    ...music,
    notes: music.notes.map((note) => noteMoved(note, moves, from)),
    ...(music.spans ? { spans: music.spans.map((span) => spanMoved(span, moves, from)) } : {}),
    ...(music.suspensionsHeld
      ? { suspensionsHeld: music.suspensionsHeld.map((each) => spanMoved(each, moves, from)) }
      : {}),
    ...(music.pedal ? { pedal: music.pedal.map((event) => pedalMoved(event, moves, from)) } : {}),
  }
}
