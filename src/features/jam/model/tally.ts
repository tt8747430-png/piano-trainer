import { CHORD_QUALITIES, type ChordQuality } from '@/shared/lib/music'
import { isRight, type JamBar } from './judge'
import type { JamChord } from './pool'

export interface JamCount<K> {
  readonly key: K
  readonly right: number
  readonly count: number
  readonly chord: JamChord
}

interface JamTally {
  readonly right: number
  readonly onTime: number
  readonly count: number
  readonly accuracy: number
  readonly byQuality: readonly JamCount<ChordQuality>[]
  readonly byDegree: readonly JamCount<number>[]
}

const judgedChord = (bar: JamBar): JamChord | null => bar.asked ?? bar.played

function countBy<K>(
  bars: readonly JamBar[],
  keyOf: (chord: JamChord) => K,
  order: (a: K, b: K) => number,
): JamCount<K>[] {
  const counts = new Map<K, JamCount<K>>()
  for (const bar of bars) {
    const chord = judgedChord(bar)
    if (!chord) continue
    const key = keyOf(chord)
    const before = counts.get(key) ?? { key, right: 0, count: 0, chord }
    counts.set(key, {
      ...before,
      right: before.right + (isRight(bar.mark) ? 1 : 0),
      count: before.count + 1,
    })
  }
  return [...counts.values()].sort((a, b) => order(a.key, b.key))
}

export function weakestOf<K>(rows: readonly JamCount<K>[]): K | null {
  const share = (row: JamCount<K>) => row.right / row.count
  if (rows.every((row) => row.right === 0)) return null
  const missed = rows.filter((row) => row.right < row.count)
  const weakest = missed.reduce<JamCount<K> | null>(
    (worst, row) =>
      worst === null ||
      share(row) < share(worst) ||
      (share(row) === share(worst) && row.count - row.right > worst.count - worst.right)
        ? row
        : worst,
    null,
  )
  return weakest?.key ?? null
}

export function jamTally(bars: readonly JamBar[]): JamTally {
  const right = bars.filter((bar) => isRight(bar.mark)).length
  return {
    right,
    onTime: bars.filter((bar) => bar.mark === 'onTime').length,
    count: bars.length,
    accuracy: bars.length === 0 ? 0 : Math.round((100 * right) / bars.length),
    byQuality: countBy(
      bars,
      (chord) => chord.quality,
      (a, b) => CHORD_QUALITIES.indexOf(a) - CHORD_QUALITIES.indexOf(b),
    ),
    byDegree: countBy(
      bars,
      (chord) => chord.degree,
      (a, b) => a - b,
    ),
  }
}
