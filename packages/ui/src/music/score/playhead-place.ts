import { SLOT_HOOK } from '../../lib/dom-hooks'
import type { Tick } from '@piano/music'
import { leftAt, xAlong, type ScoreLayout } from './layout'
import { MARK, spaceOf } from './selection'

type Laid = Pick<ScoreLayout, 'measures' | 'onsets' | 'staves' | 'heads' | 'rests'>

export const playheadX = (layout: Laid, tick: Tick): number =>
  xAlong(layout, tick, {
    onsetAt: (onset) => leftAt(layout, onset.tick),
    lead: MARK.lead * spaceOf(layout),
  })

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
