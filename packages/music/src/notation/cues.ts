import type { Tick } from '@piano/music'
import { barAt, type ChangeLabel } from './instrument-changes'
import {
  staffPlace,
  type Cue,
  type NamedCue,
  type SingleStaff,
  type TimedMusic,
  type TimedNote,
} from './types'

type Sounding = Pick<TimedNote, 'hand' | 'staff' | 'startTick' | 'durationTicks'>

interface Sung<Note extends Sounding = Sounding> {
  readonly bars: readonly { readonly startTick: Tick }[]
  readonly notes: readonly Note[]
}

const sungOn = <Note extends Sounding>(music: Sung<Note>, staff: SingleStaff): readonly Note[] =>
  music.notes.filter((n) => n.hand === 'staff' && (n.staff ?? 0) === staffPlace(staff))

const spanOf = ({ bars }: Sung, { first, last }: Pick<Cue, 'first' | 'last'>) => ({
  start: first < 0 ? -Infinity : (bars[first]?.startTick ?? Infinity),
  end: bars[last + 1]?.startTick ?? Infinity,
})

const soundingIn = <Note extends Sounding>(
  music: Sung<Note>,
  cue: Cue,
): { readonly note: Note; readonly from: Tick; readonly to: Tick }[] => {
  const { start, end } = spanOf(music, cue)
  return sungOn(music, cue.from)
    .map((note) => ({
      note,
      from: Math.max(note.startTick, start),
      to: Math.min(note.startTick + note.durationTicks, end),
    }))
    .filter(({ from, to }) => from < to)
}

const firstSounding = (music: Sung, cue: Cue): Tick =>
  Math.min(...soundingIn(music, cue).map(({ from }) => from))

function barsPlayed(music: Sung, staff: SingleStaff): ReadonlySet<number> {
  const played = new Set<number>()
  for (const { startTick, durationTicks } of sungOn(music, staff))
    for (
      let bar = Math.max(0, barAt(music.bars, startTick));
      (music.bars[bar]?.startTick ?? Infinity) < startTick + durationTicks;
      bar += 1
    )
      played.add(bar)
  return played
}

function restingRuns(music: Sung, cue: Cue): Cue[] {
  const played = barsPlayed(music, cue.staff)
  const runs: Cue[] = []
  const final = music.bars.length - 1
  for (let bar = Math.max(0, cue.first); bar <= Math.min(cue.last, final); bar += 1) {
    if (played.has(bar)) continue
    const last = bar === final ? cue.last : bar
    const run = runs.at(-1)
    if (run && run.last === bar - 1) runs[runs.length - 1] = { ...run, last }
    else runs.push({ staff: cue.staff, from: cue.from, first: bar === 0 ? cue.first : bar, last })
  }
  return runs
}

export const restingCues = (music: Sung, cues: readonly NamedCue[]): NamedCue[] =>
  cues.flatMap((cue) => {
    const runs = restingRuns(music, cue)
    if (cue.name === undefined || cue.first < 0) return runs
    const heard = runs.findIndex((run) => firstSounding(music, run) < Infinity)
    return runs
      .slice(Math.max(0, heard))
      .map((run, index) =>
        index === 0 && heard >= 0
          ? { ...run, first: barAt(music.bars, firstSounding(music, run)), name: cue.name }
          : run,
      )
  })

const cueNotes = (music: TimedMusic, cue: Cue): TimedNote[] =>
  soundingIn(music, cue).map(({ note, from, to }) => {
    const { lyrics: _words, finger: _finger, marks, ...rest } = note
    return {
      ...rest,
      startTick: from,
      durationTicks: to - from,
      staff: staffPlace(cue.staff),
      marks: { ...(from === note.startTick ? marks : {}), cue: true, mute: true },
    }
  })

export const cueLabels = (music: TimedMusic, cues: readonly NamedCue[]): ChangeLabel[] =>
  cues.flatMap((cue) => {
    if (cue.name === undefined) return []
    const tick = firstSounding(music, cue)
    return tick === Infinity
      ? []
      : [
          {
            bar: barAt(music.bars, tick),
            place: staffPlace(cue.staff),
            tick,
            text: cue.name,
            kind: 'cue',
          },
        ]
  })

export function cuedMusic(music: TimedMusic, cues: readonly Cue[]): TimedMusic {
  if (cues.length === 0) return music
  return { ...music, notes: [...music.notes, ...cues.flatMap((cue) => cueNotes(music, cue))] }
}
