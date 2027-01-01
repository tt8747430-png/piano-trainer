import { barsBand, type ScoreLayout } from '@piano/ui/score'

const BARLINE_PX = 2

export function CoveredBars({
  layout,
  firstBar,
  covered,
}: {
  layout: ScoreLayout
  firstBar: number
  covered: ReadonlySet<number>
}) {
  const isCovered = (bar: number) => covered.has(firstBar + bar)
  return layout.measures.map((measure, bar) => {
    if (!isCovered(bar) || (bar > 0 && isCovered(bar - 1))) return null
    const shown = layout.measures.findIndex((_, next) => next > bar && !isCovered(next))
    const last = layout.measures[shown === -1 ? layout.measures.length - 1 : shown - 1] ?? measure
    const afterClef = barsBand(layout, 0, 0, { top: layout.staffTop, bottom: layout.staffBottom })
    const left = bar === 0 ? afterClef.left : measure.x + BARLINE_PX / 2
    const right = last.x + last.width + (shown === -1 ? BARLINE_PX : -BARLINE_PX / 2)
    return (
      <div
        key={measure.x}
        aria-hidden
        className="pointer-events-none absolute inset-y-0 z-raised bg-(--ground,var(--background))"
        style={{ left, width: right - left }}
      />
    )
  })
}
