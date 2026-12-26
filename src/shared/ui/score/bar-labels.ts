import { printedBarNumber } from '@/shared/lib/music'

export interface LabelledBar {
  readonly section: number
  readonly tempo?: number | undefined
  readonly uncounted?: true
  readonly numberFrom?: number
}

export interface BarLabel {
  readonly number?: number
  readonly section?: number
  readonly tempo?: number
}

export type BarNumbering = 'every' | 'five' | 'ten' | 'system' | 'none'

export interface BarNumberLook {
  readonly numbering: BarNumbering
  readonly frame: 'none' | 'box' | 'circle'
}

export const acrossOneSystem = (numbering: BarNumbering): BarNumbering =>
  numbering === 'system' ? 'every' : numbering

const NUMBERED_EACH = { every: 1, five: 5, ten: 10 } as const

export function barLabels(
  bars: readonly LabelledBar[],
  from: number,
  to: number,
  pickup: boolean,
  sameHeading: (before: number, now: number) => boolean,
  numbering: BarNumbering,
): BarLabel[] {
  const numberOf = (bar: LabelledBar, at: number): number | undefined => {
    if (numbering === 'none') return undefined
    const number = printedBarNumber(bars, at, pickup)
    if (bar.numberFrom !== undefined) return number
    if (at === 0 || bar.uncounted) return undefined
    const due =
      numbering === 'system' ? at === from : number > 0 && number % NUMBERED_EACH[numbering] === 0
    return due ? number : undefined
  }
  return bars.slice(from, to).map((bar, index) => {
    const at = from + index
    const before = bars[at - 1]
    const number = numberOf(bar, at)
    const starts = before === undefined || !sameHeading(before.section, bar.section)
    return {
      ...(number === undefined ? {} : { number }),
      ...(starts ? { section: bar.section } : {}),
      ...(bar.tempo === undefined ? {} : { tempo: bar.tempo }),
    }
  })
}
