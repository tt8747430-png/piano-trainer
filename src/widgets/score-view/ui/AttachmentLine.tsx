import type { Extent } from '@piano/ui/score'
import { centreOf } from '../model/mark-ref'

export function AttachmentLine({ mark, to }: { mark: Extent; to: Extent }) {
  const x2 = centreOf(to)
  const x1 = Math.min(mark.right, Math.max(mark.left, x2))
  const below = mark.top >= to.bottom
  const y1 = below ? mark.top : mark.bottom
  const y2 = below ? to.bottom : to.top
  const left = Math.min(x1, x2) - 1
  const top = Math.min(y1, y2) - 1
  return (
    <svg
      aria-hidden
      data-slot="attachment-line"
      className="pointer-events-none absolute z-score-zone overflow-visible text-chosen-edge"
      style={{ left, top, width: Math.abs(x2 - x1) + 2, height: Math.abs(y2 - y1) + 2 }}
    >
      <line
        x1={x1 - left}
        y1={y1 - top}
        x2={x2 - left}
        y2={y2 - top}
        stroke="currentColor"
        strokeWidth={1}
        strokeDasharray="3 2"
      />
      <rect x={x2 - left - 2} y={y2 - top - 2} width={4} height={4} fill="currentColor" />
    </svg>
  )
}
