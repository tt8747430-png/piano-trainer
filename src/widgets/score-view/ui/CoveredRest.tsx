import type { Tick } from '@piano/music'
import { barsBand, playheadX, spaceOf, type ScoreLayout } from '@piano/ui/score'

const STAFF_LINES = [0, 1, 2, 3, 4] as const

export function CoveredRest({ layout, from }: { layout: ScoreLayout; from: Tick }) {
  const first = layout.measures[0]
  const last = layout.measures.at(-1)
  if (!first || !last || from >= last.startTick + last.ticks) return null
  const left =
    from <= first.startTick
      ? barsBand(layout, 0, 0, { top: layout.staffTop, bottom: layout.staffBottom }).left
      : playheadX(layout, from)
  const space = spaceOf(layout)
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute -top-1 right-0 -bottom-2 z-raised bg-(--ground,var(--background))"
      style={{ left }}
    >
      {STAFF_LINES.map((line) => (
        <span
          key={line}
          className="absolute left-0 h-px -translate-y-1/2 bg-foreground/40"
          style={{ top: layout.staffTop + line * space, width: last.x + last.width - left }}
        />
      ))}
    </div>
  )
}
