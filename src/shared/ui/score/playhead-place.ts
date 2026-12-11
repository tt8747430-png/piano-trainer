import type { Tick } from '@/shared/lib/music'
import { leftAt, xAmong, type ScoreLayout } from './layout'
import { MARK, spaceOf } from './selection'

type Laid = Pick<ScoreLayout, 'measures' | 'onsets' | 'staves' | 'heads' | 'rests'>

export function playheadX(layout: Laid, tick: Tick): number {
  const measure =
    layout.measures.find((m) => tick < m.startTick + m.ticks) ?? layout.measures.at(-1)
  if (!measure) return 0
  const end = measure.startTick + measure.ticks
  const lead = MARK.lead * spaceOf(layout)
  const onsets = layout.onsets
    .filter((onset) => onset.tick >= measure.startTick && onset.tick < end)
    .map((onset) => ({ tick: onset.tick, x: leftAt(layout, onset.tick) - lead }))
  const opening = onsets.some((onset) => onset.tick === measure.startTick)
    ? []
    : [{ tick: measure.startTick, x: Math.max(measure.x, measure.notes - lead) }]
  return xAmong([...opening, ...onsets, { tick: end, x: measure.x + measure.width }], tick)
}

export function playheadSpan(layout: Pick<ScoreLayout, 'staffTop' | 'staffBottom'>): {
  readonly top: number
  readonly height: number
} {
  return { top: layout.staffTop, height: layout.staffBottom - layout.staffTop }
}

export function followScroll(x: number, view: { left: number; width: number }): number | null {
  if (x >= view.left + view.width / 4 && x <= view.left + (view.width * 3) / 4) return null
  return Math.max(0, x - view.width / 4)
}
