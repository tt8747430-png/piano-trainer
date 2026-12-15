import type { Performance } from '@/shared/lib/arrangement'
import type { TimeSignature } from '@/shared/lib/music'
import { breakLine } from '@/shared/lib'
import type { NextLine, Score } from '@/shared/lib/notation'

export interface ScoreLine {
  readonly first: number
  readonly score: Score
  readonly timeBefore: TimeSignature | undefined
  readonly next: NextLine | undefined
}

export function scoreLines(
  score: Score,
  performance: Performance,
  fit?: {
    readonly room: number
    readonly widths: readonly number[]
    readonly most?: number | undefined
  },
): ScoreLine[] {
  const lines: ScoreLine[] = []
  const add = (from: number, to: number) =>
    lines.push({
      first: from,
      score: { ...score, measures: score.measures.slice(from, to) },
      timeBefore: score.measures[from - 1]?.time,
      next: score.measures[to],
    })
  let start = 0
  score.measures.forEach((_, index) => {
    const bar = performance.bars[index]
    const next = performance.bars[index + 1]
    const ends = !next || next.section !== bar?.section || next.line !== bar.line
    if (!ends) return
    const sizes = fit
      ? breakLine(fit.widths.slice(start, index + 1), fit.room, fit.most)
      : [index + 1 - start]
    for (const size of sizes) {
      add(start, start + size)
      start += size
    }
  })
  return lines
}
