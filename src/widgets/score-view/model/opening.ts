import type { Performance } from '@/shared/lib/arrangement'

export function opening(performance: Performance, bars: number): Performance {
  const end = performance.bars[bars]?.startTick
  if (end === undefined) return performance
  return {
    ...performance,
    totalTicks: end,
    bars: performance.bars.slice(0, bars),
    chords: performance.chords.filter((chord) => chord.startTick < end),
    notes: performance.notes
      .filter((note) => note.startTick < end)
      .map((note) =>
        note.startTick + note.durationTicks > end
          ? { ...note, durationTicks: end - note.startTick }
          : note,
      ),
    beatGroups: performance.beatGroups.filter((group) => group.tick < end),
    pedal: performance.pedal.filter((event) => event.tick < end),
  }
}
