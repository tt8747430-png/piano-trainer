import type { Measure } from './types'

interface BarSign {
  readonly kind: 'barRepeat' | 'multiRest'
  readonly element: string | null
}

export interface WrittenBar {
  readonly first: number
  readonly count: number
  readonly sign: BarSign | null
}

function restRun(measures: readonly Measure[], index: number): number {
  const drawn = measures[index]?.drawn
  const starts =
    drawn === 'rest' || (drawn === 'restOn' && measures[index - 1]?.drawn === undefined)
  if (!starts) return 1
  let end = index + 1
  while (measures[end]?.drawn === 'restOn') end += 1
  return end - index
}

function repeatSign(measures: readonly Measure[], index: number): BarSign | null {
  const measure = measures[index]
  if (measure?.drawn === 'repeat') return { kind: 'barRepeat', element: 'mRpt num.visible="false"' }
  if (measure?.drawn === 'repeat4') {
    const start = [0, 1, 2, 3].find((back) => measures[index - back]?.barRepeat === 4) ?? 0
    return { kind: 'barRepeat', element: start === 0 ? 'multiRpt num="4"' : null }
  }
  if (measure?.drawn !== 'repeat2') return null
  const pair = measure.barRepeat === 2 ? measures[index + 1] : measures[index - 1]
  const first = measure.barRepeat === 2 ? measure : pair
  return pair?.drawn === 'repeat2' && first?.barRepeat === 2
    ? { kind: 'barRepeat', element: 'mRpt2' }
    : null
}

export function writtenBars(measures: readonly Measure[], from: number, to: number): WrittenBar[] {
  const bars: WrittenBar[] = []
  for (let first = from; first < to;) {
    const count = restRun(measures, first)
    const sign: BarSign | null =
      count > 1
        ? { kind: 'multiRest', element: `multiRest num="${count}"` }
        : repeatSign(measures, first)
    bars.push({ first, count, sign })
    first += count
  }
  return bars
}
