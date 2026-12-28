import { VERDICT_INK, VERDICT_SHAPE, type VerdictMark } from '@piano/ui/music'
import type { ScoreLayout } from '@piano/ui/score'

export function VerdictShapes({
  layout,
  heads,
}: {
  layout: Pick<ScoreLayout, 'heads'>
  heads: ReadonlyMap<string, VerdictMark>
}) {
  if (heads.size === 0) return null
  return (
    <div
      aria-hidden
      data-slot="verdict-shapes"
      className="pointer-events-none absolute inset-0 z-raised"
    >
      {(layout.heads ?? []).flatMap((head) => {
        const verdict = heads.get(head.id)
        if (!verdict) return []
        return [
          <span
            key={head.id}
            data-verdict={verdict}
            className="absolute -translate-y-1/2 text-xs leading-none font-semibold"
            style={{
              left: head.right + 2,
              top: (head.top + head.bottom) / 2,
              color: VERDICT_INK[verdict],
            }}
          >
            {VERDICT_SHAPE[verdict]}
          </span>,
        ]
      })}
    </div>
  )
}
