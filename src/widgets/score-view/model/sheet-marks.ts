import { barsBand, type ScoreLayout, type ScoreMark } from '@piano/ui/score'
import type { BarRange } from '@/features/playback'

export interface MarkedBars {
  readonly loop: BarRange | null
  readonly washed?: readonly number[] | undefined
  readonly weak?: readonly BarRange[] | undefined
}

export const weakShown = ({ loop, weak = [] }: MarkedBars): readonly BarRange[] =>
  weak.filter((zone) => !loop || zone.last < loop.first || zone.first > loop.last)

export function sheetMarks(layout: ScoreLayout, firstBar: number, bars: MarkedBars): ScoreMark[] {
  const lastBar = firstBar + layout.measures.length - 1
  const across = (kind: ScoreMark['kind'], { first, last }: BarRange): ScoreMark[] =>
    last < firstBar || first > lastBar
      ? []
      : [
          {
            kind,
            box: barsBand(
              layout,
              Math.max(first, firstBar) - firstBar,
              Math.min(last, lastBar) - firstBar,
              { top: layout.staffTop, bottom: layout.staffBottom },
            ),
          },
        ]
  return [
    ...(bars.washed ?? []).flatMap((bar) => across('changed', { first: bar, last: bar })),
    ...weakShown(bars).flatMap((zone) => across('weak', zone)),
    ...(bars.loop ? across('loop', bars.loop) : []),
  ]
}
