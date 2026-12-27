import { staffPlace, type Cue, type SingleStaff, type TimedMusic, type TimedNote } from './types'

const sungOn = (music: TimedMusic, staff: SingleStaff): readonly TimedNote[] =>
  music.notes.filter((n) => n.hand === 'staff' && (n.staff ?? 0) === staffPlace(staff))

function cueNotes(music: TimedMusic, { staff, from, first, last }: Cue): TimedNote[] {
  const own = sungOn(music, staff)
  const other = sungOn(music, from)
  return music.bars.flatMap(({ startTick: start }, bar) => {
    if (bar < first || bar > last) return []
    const end = music.bars[bar + 1]?.startTick ?? Infinity
    if (own.some((n) => n.startTick < end && n.startTick + n.durationTicks > start)) return []
    return other
      .filter((n) => n.startTick >= start && n.startTick < end)
      .map(({ lyrics: _words, finger: _finger, ...n }) => ({
        ...n,
        staff: staffPlace(staff),
        voice: 2 as const,
        marks: { ...n.marks, cue: true as const },
      }))
  })
}

export function cuedMusic(music: TimedMusic, cues: readonly Cue[]): TimedMusic {
  if (cues.length === 0) return music
  return { ...music, notes: [...music.notes, ...cues.flatMap((cue) => cueNotes(music, cue))] }
}
