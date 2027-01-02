import type { Performance } from '@piano/music/arrangement'
import type { TimeSignature } from '@piano/music'
import {
  breakSystems,
  heldWordsAt,
  sungLinesOf,
  systemScore,
  type NextSystem,
  type Score,
  type SystemRoom,
} from '@piano/music/notation'

import type { MeasuredBars } from './sheet-measures'

export interface ScoreSystem {
  readonly first: number
  readonly score: Score
  readonly timeBefore: TimeSignature | undefined
  readonly next: NextSystem | undefined
}

export function scoreSystems(
  score: Score,
  performance: Performance,
  fit?: SystemRoom & MeasuredBars,
): ScoreSystem[] {
  const systems: ScoreSystem[] = []
  const add = (from: number, to: number) =>
    systems.push({
      first: from,
      score: {
        ...systemScore(score, from, to),
        sungLines: sungLinesOf(score.measures, from, score.staves),
        heldWords: heldWordsAt(score.measures, from, score.staves),
      },
      timeBefore: score.measures[from - 1]?.time,
      next: score.measures[to],
    })
  let start = 0
  score.measures.forEach((_, index) => {
    const bar = performance.bars[index]
    const next = performance.bars[index + 1]
    const ends =
      !next ||
      next.section !== bar?.section ||
      (typeof fit?.perSystem === 'number'
        ? score.measures[index + 1]?.frameBreak === true
        : next.system !== bar.system)
    if (!ends) return
    const sizes = fit
      ? breakSystems(fit.widths.slice(start, index + 1), fit, {
          pickup: start === 0 && score.pickup === true,
          last: !next,
          leads: fit.leads.slice(start, index + 1),
        })
      : [index + 1 - start]
    for (const size of sizes) {
      add(start, start + size)
      start += size
    }
  })
  return systems
}
