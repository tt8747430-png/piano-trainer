import type { KeyMark, ShownKeys } from '@piano/ui/music'
import { noteFingers, type Performance } from '@piano/music/arrangement'
import { type Hand, type Midi } from '@piano/music'

function positionKeys(performance: Performance, hand: Hand): Midi[] {
  const placed: { key: Midi; finger: number }[] = []
  for (const note of performance.notes) {
    if (note.hand !== hand || note.finger === undefined) continue
    const same = placed.find((each) => each.finger === note.finger)
    if (same) {
      if (same.key !== note.midi) break
      continue
    }
    if (placed.some((each) => each.key === note.midi)) continue
    placed.push({ key: note.midi, finger: note.finger })
  }
  if (placed.length >= 2) return placed.map((each) => each.key)
  const end = performance.bars[1]?.startTick ?? performance.totalTicks
  return [
    ...new Set(
      performance.notes
        .filter((note) => note.hand === hand && note.startTick < end)
        .map((note) => note.midi),
    ),
  ]
}

export function firstPosition(
  performance: Performance,
  hands: readonly Hand[],
  tonic: number,
): ShownKeys {
  const fingers = noteFingers(performance.notes)
  const marks = new Map<Midi, KeyMark>()
  for (const hand of hands)
    for (const key of positionKeys(performance, hand)) {
      const played = performance.notes.find((note) => note.midi === key && note.hand === hand)
      const spelled = played?.spelled
      const number = played && fingers.get(played)
      marks.set(key, {
        tone: key % 12 === tonic ? 'tonic' : 'scale',
        ...(spelled ? { label: spelled } : {}),
        ...(number ? { finger: { hand, number } } : {}),
      })
    }
  return { keys: [...marks.keys()].sort((a, b) => a - b), marks }
}
