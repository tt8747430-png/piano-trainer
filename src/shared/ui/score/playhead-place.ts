import { SLOT_HOOK } from '@piano/ui/lib'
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

export const marginOf = (system: Element): number =>
  system.querySelector(SLOT_HOOK.is('magic-margin'))?.getBoundingClientRect().width ?? 0

interface Edges {
  readonly left: number
  readonly right: number
  readonly top: number
  readonly bottom: number
}

export function turnedTo(
  mark: Edges,
  view: Pick<Edges, 'left' | 'right'>,
  system: Pick<Edges, 'left' | 'right'>,
  { margin, ahead }: { readonly margin: number; readonly ahead: number },
): Edges | null {
  const room = view.right - view.left - margin
  const quarter = room / 4
  const late = mark.left > view.right - room * ahead && system.right > view.right
  const early = mark.left < view.left + margin + quarter / 2 && system.left < view.left
  if (!late && !early) return null
  return {
    left: Math.max(mark.left - quarter - margin, system.left),
    right: Math.min(mark.left + 3 * quarter, system.right),
    top: mark.top,
    bottom: mark.bottom,
  }
}

export function followScroll(x: number, view: { left: number; width: number }): number | null {
  if (x >= view.left + view.width / 4 && x <= view.left + (view.width * 3) / 4) return null
  return Math.max(0, x - view.width / 4)
}
