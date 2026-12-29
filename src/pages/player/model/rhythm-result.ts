import type { PlayedRhythm, RunStep } from '@/entities/progress'
import type { RhythmRun, TapVerdict } from '@/features/playback'
import type { PracticeView } from '@/widgets/player'
import type { Performance } from '@piano/music/arrangement'
import { unplayedBars } from './run-music'

const HIT: ReadonlySet<TapVerdict> = new Set(['onTime', 'close'])

export interface RhythmResult {
  readonly steps: readonly RunStep[]
  readonly unplayed: readonly number[]
  readonly accuracy: number
  readonly rhythm: PlayedRhythm
}

export function rhythmResult(
  performance: Performance,
  run: RhythmRun,
  hands: PracticeView['hands'],
): RhythmResult {
  const steps = performance.bars.map((): RunStep => 'clean')
  const { judgement } = run
  const tapped = new Set(run.onsets.map(({ beatGroup }) => performance.beatGroups[beatGroup]?.bar))
  run.onsets.forEach((onset, index) => {
    const verdict = judgement.onsets[index]?.verdict
    const bar = performance.beatGroups[onset.beatGroup]?.bar
    if (verdict !== undefined && !HIT.has(verdict) && bar !== undefined) steps[bar] = 'slip'
  })
  const hit = judgement.onsets.filter((each) => HIT.has(each.verdict)).length
  return {
    steps,
    unplayed: unplayedBars(performance, hands, (bar) => tapped.has(bar)),
    accuracy: judgement.accuracy,
    rhythm: {
      notes: judgement.onsets.length,
      hit,
      missed: judgement.onsets.filter((each) => each.verdict === 'missed').length,
      extra: judgement.extra,
      offsetMs: judgement.meanOffset === null ? null : Math.round(judgement.meanOffset * 1000),
    },
  }
}
