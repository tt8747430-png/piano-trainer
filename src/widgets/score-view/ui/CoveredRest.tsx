import type { Tick } from '@piano/music'
import { barsBand, OFF_MIDDLE_PX, playheadX, spaceOf, type ScoreLayout } from '@piano/ui/score'

const STAFF_LINES = [0, 1, 2, 3, 4] as const
const LINE_PX = 1

export function CoveredRest({ layout, from }: { layout: ScoreLayout; from: Tick }) {
  const first = layout.measures[0]
  const last = layout.measures.at(-1)
  if (!first || !last || from >= last.startTick + last.ticks) return null
  const left =
    from <= first.startTick
      ? barsBand(layout, 0, 0, { top: layout.staffTop, bottom: layout.staffBottom }).left
      : playheadX(layout, from)
  const space = spaceOf(layout)
  const width = last.x + last.width - left
  return (
    <>
      <div
        aria-hidden
        className="pointer-events-none absolute -top-1 right-0 -bottom-2 z-raised bg-(--ground,var(--background))"
        style={{ left }}
      />
      <svg
        aria-hidden
        data-slot="empty-staff"
        className="pointer-events-none absolute inset-0 z-raised size-full overflow-visible fill-foreground"
        shapeRendering="crispEdges"
      >
        {STAFF_LINES.map((line) => (
          <rect
            key={line}
            x={left}
            y={layout.staffTop + line * space - LINE_PX / 2 + OFF_MIDDLE_PX}
            width={width}
            height={LINE_PX}
          />
        ))}
      </svg>
    </>
  )
}
