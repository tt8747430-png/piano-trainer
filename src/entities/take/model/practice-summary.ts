import type { Performance } from '@piano/music/arrangement'
import { feedbackOf, type Feedback } from './feedback'
import type { Take } from './types'

export interface PracticeSummary {
  readonly last: number
  readonly best: number
  readonly bars: readonly (number | null)[]
  readonly speed: number
}

function barShares(
  feedback: Pick<Feedback, 'notes'>,
  bars: Performance['bars'],
): (number | null)[] {
  const earned = bars.map(() => 0)
  const judged = bars.map(() => 0)
  for (const note of feedback.notes) {
    const bar = bars.findLastIndex((each) => each.startTick <= note.tick)
    if (bar < 0) continue
    judged[bar] = (judged[bar] ?? 0) + 1
    earned[bar] = (earned[bar] ?? 0) + 1 - note.penalty
  }
  return judged.map((count, bar) => (count === 0 ? null : (earned[bar] ?? 0) / count))
}

export function practiceSummary(
  performance: Pick<Performance, 'notes' | 'bars'>,
  takes: readonly Take[],
  tempo: number,
): PracticeSummary | null {
  const judged = takes
    .toSorted((a, b) => a.made - b.made)
    .flatMap((take) => {
      const { notes, percent } = feedbackOf(performance, take)
      return percent === null ? [] : [{ take, notes, percent }]
    })
  const last = judged.at(-1)
  if (!last) return null
  return {
    last: last.percent,
    best: Math.max(...judged.map(({ percent }) => percent)),
    bars: barShares(last, performance.bars),
    speed: last.take.tempo / tempo,
  }
}

export interface Bars {
  readonly first: number
  readonly last: number
}

export type NextStep =
  | { readonly kind: 'loop'; readonly bars: Bars; readonly speed: number }
  | { readonly kind: 'tempo'; readonly speed: number }

export const WEAK = 0.8
const LOOP_SPEED = 0.7

export function nextStep(summary: Pick<PracticeSummary, 'bars' | 'speed'>): NextStep | null {
  const worst = weakestBars(summary.bars)
  if (worst) return { kind: 'loop', bars: worst, speed: LOOP_SPEED }
  if (summary.speed < 0.99) return { kind: 'tempo', speed: summary.speed < 0.74 ? 0.75 : 1 }
  return null
}

export function weakZones(shares: readonly (number | null)[]): readonly Bars[] {
  const zones: Bars[] = []
  for (const [bar, share] of shares.entries()) {
    if (share === null || share >= WEAK) continue
    const before = zones.at(-1)
    if (before?.last === bar - 1) zones[zones.length - 1] = { first: before.first, last: bar }
    else zones.push({ first: bar, last: bar })
  }
  return zones
}

export function weakAfter(
  before: readonly Bars[],
  played: Bars | null,
  found: readonly Bars[],
): readonly Bars[] {
  if (!played) return found
  const left = before.filter(({ first, last }) => last < played.first || first > played.last)
  return [...left, ...found].toSorted((a, b) => a.first - b.first)
}

export function weakestBars(
  bars: readonly (number | null)[],
  pausesIn: (bar: number) => number = () => 0,
): Bars | null {
  let worst: { bars: Bars; share: number } | null = null
  const paused = (range: Bars) =>
    pausesIn(range.first) + (range.last > range.first ? pausesIn(range.last) : 0)
  for (const [bar, share] of bars.entries()) {
    if (share === null) continue
    const next = bars[bar + 1]
    if (Math.min(share, next ?? share) >= WEAK) continue
    const found =
      next === null || next === undefined
        ? { bars: { first: bar, last: bar }, share }
        : { bars: { first: bar, last: bar + 1 }, share: (share + next) / 2 }
    const tied =
      worst !== null && found.share === worst.share && paused(found.bars) > paused(worst.bars)
    if (!worst || found.share < worst.share || tied) worst = found
  }
  return worst?.bars ?? null
}
