import { fingerPart, type Finger } from '@piano/music'
import { playedBy, type PerformanceNote } from './types'

const known = new WeakMap<readonly PerformanceNote[], ReadonlyMap<PerformanceNote, Finger>>()

export function noteFingers(
  notes: readonly PerformanceNote[],
): ReadonlyMap<PerformanceNote, Finger> {
  const before = known.get(notes)
  if (before) return before
  const fingers = new Map<PerformanceNote, Finger>()
  for (const hand of ['rh', 'lh'] as const) {
    const played = notes
      .filter((note) => playedBy(note) === hand && !note.silent)
      .toSorted((a, b) => a.startTick - b.startTick || a.midi - b.midi)
    const own = fingerPart(
      played.map((note) => ({
        key: note.midi,
        start: note.startTick,
        end: note.startTick + note.durationTicks,
        finger: note.finger,
      })),
      hand,
    )
    played.forEach((note, i) => {
      const finger = own[i]
      if (finger) fingers.set(note, finger)
    })
  }
  known.set(notes, fingers)
  return fingers
}
