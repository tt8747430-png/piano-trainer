import type { Performance, PerformanceNote } from '@/shared/lib/arrangement'
import type { VerdictMark } from '@/shared/ui'
import {
  judgeTaps,
  TAP_REACH,
  type JudgedOnset,
  type RhythmJudgement,
  type TapVerdict,
} from './rhythm-judge'

const SAME_TAP = 1e-6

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
    return note && note.silent !== true && practised(note) ? [note] : []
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
  const lastTap = taps.at(-1)
  const last =
    lastTap === undefined
      ? null
      : (judged.onsets
          .filter(
            (onset) =>
              onset.offset !== null && Math.abs(onset.at + onset.offset - lastTap) < SAME_TAP,
          )
          .at(-1) ?? null)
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

const MARK: Readonly<Record<TapVerdict, VerdictMark>> = {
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
      marks.set(`${note.startTick}:${note.midi}`, MARK[verdict])
  })
  return marks
}
