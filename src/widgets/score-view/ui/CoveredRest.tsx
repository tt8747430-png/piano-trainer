import type { Tick } from '@piano/music'
import { NOTATION_STYLE } from '@piano/music/notation'
import { barsBand, fittedLine, playheadX, spaceOf, type ScoreLayout } from '@piano/ui/score'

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
  const line = fittedLine(NOTATION_STYLE.staffLineThickness * space, window.devicePixelRatio)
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
        {STAFF_LINES.map((at) => (
          <rect
            key={at}
            x={left}
            y={layout.staffTop + at * space - line.width / 2 + line.shift}
            width={width}
            height={line.width}
          />
        ))}
      </svg>
    </>
  )
}
