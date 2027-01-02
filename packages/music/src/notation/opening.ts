import type { TimedMusic } from './types'

export function firstBarsOf(music: TimedMusic, bars: number): TimedMusic {
  const end = music.bars[bars]?.startTick
  if (end === undefined) return music
  return {
    ...music,
    bars: music.bars.slice(0, bars),
    notes: music.notes
      .filter((note) => note.startTick < end)
      .map((note) =>
        note.startTick + note.durationTicks > end
          ? { ...note, durationTicks: end - note.startTick }
          : note,
      ),
    chords: music.chords.filter((chord) => chord.startTick < end),
    ...(music.pedal ? { pedal: music.pedal.filter((event) => event.tick < end) } : {}),
  }
}
