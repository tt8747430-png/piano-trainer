import { printedBarNumber } from '@/shared/lib/music'

export interface LabelledBar {
  readonly section: number
  readonly tempo?: number | undefined
  readonly movement?: true
  readonly uncounted?: true
  readonly numberFrom?: number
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
  sameHeading: (before: number, now: number) => boolean = (before, now) => before === now,
): BarLabel[] {
  return bars.slice(from, to).map((bar, index) => {
    const at = from + index
    const before = bars[at - 1]
    const starts = before === undefined || !sameHeading(before.section, bar.section)
    return {
      ...((index === 0 && at > 0 && !bar.movement && !bar.uncounted) || bar.numberFrom !== undefined
        ? { number: printedBarNumber(bars, at, pickup) }
        : {}),
      ...(starts ? { section: bar.section } : {}),
      ...(bar.tempo === undefined ? {} : { tempo: bar.tempo }),
    }
  })
}
