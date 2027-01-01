import { Fragment } from 'react'
import { barsBand, MARK_CLASS, type ScoreLayout } from '@piano/ui/score'
import { cn } from '@piano/ui/lib'
import type { BarRange } from '@/features/playback'

const BARLINE_PX = 2
const NUMBER_BEFORE_BAR_PX = 5

export function CoveredBars({
  layout,
  firstBar,
  covered,
  loop,
}: {
  layout: ScoreLayout
  firstBar: number
  covered: ReadonlySet<number>
  loop: BarRange | null
}) {
  const isCovered = (bar: number) => covered.has(firstBar + bar)
  return layout.measures.map((measure, bar) => {
    if (!isCovered(bar) || (bar > 0 && isCovered(bar - 1))) return null
    const shown = layout.measures.findIndex((_, next) => next > bar && !isCovered(next))
    const lastCovered = shown === -1 ? layout.measures.length - 1 : shown - 1
    const last = layout.measures[lastCovered] ?? measure
    const staves = { top: layout.staffTop, bottom: layout.staffBottom }
    const afterClef = barsBand(layout, 0, 0, staves)
    const looped = loop && {
      first: Math.max(bar, loop.first - firstBar),
      last: Math.min(lastCovered, loop.last - firstBar),
    }
    const left = bar === 0 ? afterClef.left : measure.x + BARLINE_PX / 2
    const right = last.x + last.width + (shown === -1 ? BARLINE_PX : -BARLINE_PX / 2)
    return (
      <Fragment key={measure.x}>
        <div
          aria-hidden
          className="pointer-events-none absolute -top-1 -bottom-2 z-raised bg-(--ground,var(--background))"
          style={{ left, width: right - left }}
        >
          {bar === 0 ? null : (
            <span
              className="absolute top-0 bg-inherit"
              style={{
                left: -NUMBER_BEFORE_BAR_PX,
                width: NUMBER_BEFORE_BAR_PX + 1,
                height: layout.staffTop,
              }}
            />
          )}
        </div>
        {looped && looped.first <= looped.last ? (
          <div
            aria-hidden
            className={cn('pointer-events-none absolute z-raised', MARK_CLASS.loop)}
            style={{ ...barsBand(layout, looped.first, looped.last, staves) }}
          />
        ) : null}
      </Fragment>
    )
  })
}
