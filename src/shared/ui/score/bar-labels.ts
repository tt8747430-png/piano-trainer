import { barNumber } from '@/shared/lib/music'

export interface LabelledBar {
  readonly section: number
  readonly tempo?: number | undefined
}

export interface BarLabel {
  readonly number?: number
  readonly section?: number
  readonly tempo?: number
}

export function barLabels(
  bars: readonly LabelledBar[],
  from: number,
  to: number,
  pickup: boolean,
): BarLabel[] {
  return bars.slice(from, to).map((bar, index) => {
    const at = from + index
    const starts = at === 0 || bars[at - 1]?.section !== bar.section
    return {
      ...(index === 0 && at > 0 ? { number: barNumber(at, pickup) } : {}),
      ...(starts ? { section: bar.section } : {}),
      ...(bar.tempo === undefined ? {} : { tempo: bar.tempo }),
    }
  })
}
