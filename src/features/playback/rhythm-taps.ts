import type { VerdictMark } from '@piano/ui/music'
import { isStruck, type Performance, type PerformanceNote } from '@piano/music/arrangement'
import {
  judgeTaps,
  TAP_REACH,
  type JudgedOnset,
  type RhythmJudgement,
  type TapVerdict,
} from './rhythm-judge'

export interface RhythmOnset {
  readonly beatGroup: number
  readonly at: number
}

interface Cue {
  readonly beatGroup: number
  readonly at: number
}

export interface RhythmRun {
  readonly onsets: readonly RhythmOnset[]
  readonly judgement: RhythmJudgement
  readonly last: JudgedOnset | null
}

const struckNotes = (
  performance: Performance,
  beatGroup: number,
  practised: (note: PerformanceNote) => boolean,
): PerformanceNote[] =>
  (performance.beatGroups[beatGroup]?.notes ?? []).flatMap((index) => {
    const note = performance.notes[index]
    return note && note.silent !== true && isStruck(note) && practised(note) ? [note] : []
  })

export function rhythmOnsets(
  performance: Performance,
  practised: (note: PerformanceNote) => boolean,
  cues: readonly Cue[],
  start: number,
): RhythmOnset[] {
  return cues.flatMap((cue) =>
    struckNotes(performance, cue.beatGroup, practised).length > 0
      ? [{ beatGroup: cue.beatGroup, at: start + cue.at }]
      : [],
  )
}

export const tapsCountFrom = (cues: readonly Cue[], start: number): number =>
  start + Math.min(...cues.map((cue) => cue.at)) - TAP_REACH

export function rhythmSoFar(
  onsets: readonly RhythmOnset[],
  taps: readonly number[],
  now: number,
): RhythmRun {
  const due = onsets.filter((onset) => onset.at <= now + TAP_REACH)
  const judged = judgeTaps(
    due.map((onset) => onset.at),
    taps,
  )
  const settled = judged.onsets.map((onset) =>
    onset.verdict === 'missed' && onset.at > now - TAP_REACH ? null : onset,
  )
  const last =
    judged.onsets
      .filter((onset) => onset.offset !== null)
      .toSorted((one, other) => one.at + (one.offset ?? 0) - (other.at + (other.offset ?? 0)))
      .at(-1) ?? null
  return {
    onsets: due.filter((_, index) => settled[index] !== null),
    judgement: {
      ...judged,
      onsets: settled.filter((onset): onset is JudgedOnset => onset !== null),
    },
    last,
  }
}

export function rhythmOver(onsets: readonly RhythmOnset[], taps: readonly number[]): RhythmRun {
  const judgement = judgeTaps(
    onsets.map((onset) => onset.at),
    taps,
  )
  return { onsets, judgement, last: null }
}

export const TAP_MARK: Readonly<Record<TapVerdict, VerdictMark>> = {
  onTime: 'right',
  close: 'right',
  early: 'early',
  late: 'late',
  missed: 'missed',
}

export function rhythmMarks(
  performance: Performance,
  practised: (note: PerformanceNote) => boolean,
  run: RhythmRun,
): ReadonlyMap<string, VerdictMark> {
  const marks = new Map<string, VerdictMark>()
  run.onsets.forEach((onset, index) => {
    const verdict = run.judgement.onsets[index]?.verdict
    if (verdict === undefined) return
    for (const note of struckNotes(performance, onset.beatGroup, practised))
      marks.set(`${note.startTick}:${note.midi}`, TAP_MARK[verdict])
  })
  return marks
}
