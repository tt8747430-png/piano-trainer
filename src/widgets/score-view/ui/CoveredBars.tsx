import { barsBand, type ScoreLayout } from '@piano/ui/score'

export function CoveredBars({ layout, count }: { layout: ScoreLayout; count: number }) {
  const covered = Math.min(count, layout.measures.length)
  const last = layout.measures[covered - 1]
  if (!last) return null
  const { left } = barsBand(layout, 0, covered - 1, {
    top: layout.staffTop,
    bottom: layout.staffBottom,
  })
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-y-0 z-raised bg-paper"
      style={{ left, width: last.x + last.width - left }}
    />
  )
}
