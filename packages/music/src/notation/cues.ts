import type { ChangeLabel } from './instrument-changes'
import {
  staffPlace,
  type Cue,
  type NamedCue,
  type SingleStaff,
  type TimedMusic,
  type TimedNote,
} from './types'

const sungOn = (music: TimedMusic, staff: SingleStaff): readonly TimedNote[] =>
  music.notes.filter((n) => n.hand === 'staff' && (n.staff ?? 0) === staffPlace(staff))

function cueNotes(music: TimedMusic, { staff, from, first, last }: Cue): TimedNote[] {
  const own = sungOn(music, staff)
  const other = sungOn(music, from)
  const endOf = (bar: number) => music.bars[bar + 1]?.startTick ?? Infinity
  const isCued = music.bars.map(
    ({ startTick: start }, bar) =>
      bar >= first &&
      bar <= last &&
      !own.some((n) => n.startTick < endOf(bar) && n.startTick + n.durationTicks > start),
  )
  return music.bars.flatMap(({ startTick: start }, bar) => {
    if (!isCued[bar]) return []
    const end = endOf(bar)
    const playedAgain = isCued.indexOf(false, bar)
    const cueEnd = playedAgain < 0 ? Infinity : endOf(playedAgain - 1)
    return other
      .filter((n) => n.startTick >= start && n.startTick < end)
      .map(({ lyrics: _words, finger: _finger, ...n }) => ({
        ...n,
        durationTicks: Math.min(n.durationTicks, cueEnd - n.startTick),
        staff: staffPlace(staff),
        voice: 2 as const,
        marks: { ...n.marks, cue: true as const, mute: true as const },
      }))
  })
}

export const cueLabels = (music: TimedMusic, cues: readonly NamedCue[]): ChangeLabel[] =>
  cues.flatMap((cue) => {
    const [first] = cueNotes(music, cue)
    if (!first || cue.name === undefined) return []
    const bar = music.bars.findLastIndex((each) => each.startTick <= first.startTick)
    return [
      { bar, place: staffPlace(cue.staff), tick: first.startTick, text: cue.name, kind: 'cue' },
    ]
  })

export function cuedMusic(music: TimedMusic, cues: readonly Cue[]): TimedMusic {
  if (cues.length === 0) return music
  return { ...music, notes: [...music.notes, ...cues.flatMap((cue) => cueNotes(music, cue))] }
}
