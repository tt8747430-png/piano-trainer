import { partitionPoint } from '@piano/music'

export const TAP_ON_TIME = 0.04
export const TAP_CLOSE = 0.1
export const TAP_REACH = 0.25

export type TapVerdict = 'onTime' | 'close' | 'early' | 'late' | 'missed'

export interface JudgedOnset {
  readonly at: number
  readonly verdict: TapVerdict
  readonly offset: number | null
}

export interface RhythmJudgement {
  readonly onsets: readonly JudgedOnset[]
  readonly extra: number
  readonly accuracy: number
  readonly meanOffset: number | null
}

const verdictOf = (offset: number): TapVerdict =>
  Math.abs(offset) <= TAP_ON_TIME
    ? 'onTime'
    : Math.abs(offset) <= TAP_CLOSE
      ? 'close'
      : offset < 0
        ? 'early'
        : 'late'

function reachOf(onsets: readonly number[], at: number): number {
  const before = onsets[at - 1]
  const after = onsets[at + 1]
  const gaps = [
    before === undefined ? Infinity : (onsets[at] ?? 0) - before,
    after === undefined ? Infinity : after - (onsets[at] ?? 0),
  ]
  return Math.min(TAP_REACH, Math.min(...gaps) / 2)
}

export function judgeTaps(onsets: readonly number[], taps: readonly number[]): RhythmJudgement {
  const sorted = [...taps].sort((a, b) => a - b)
  const used = new Set<number>()
  const judged = onsets.map((at, index): JudgedOnset => {
    const reach = reachOf(onsets, index)
    let best: number | null = null
    const first = partitionPoint(sorted, (tap) => tap < at - reach)
    for (let t = first; t < sorted.length; t++) {
      const tap = sorted[t]
      if (tap === undefined || tap > at + reach) break
      if (used.has(t)) continue
      if (best === null || Math.abs(tap - at) < Math.abs((sorted[best] ?? 0) - at)) best = t
    }
    if (best === null) return { at, verdict: 'missed', offset: null }
    used.add(best)
    const offset = (sorted[best] ?? at) - at
    return { at, verdict: verdictOf(offset), offset }
  })
  const hit = judged.filter((each) => each.verdict === 'onTime' || each.verdict === 'close')
  const offsets = judged.flatMap((each) => (each.offset === null ? [] : [each.offset]))
  const extra = sorted.length - used.size
  return {
    onsets: judged,
    extra,
    accuracy: onsets.length === 0 ? 100 : Math.round((hit.length / (onsets.length + extra)) * 100),
    meanOffset:
      offsets.length === 0 ? null : offsets.reduce((sum, each) => sum + each, 0) / offsets.length,
  }
}
