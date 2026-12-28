import { cn } from '../lib/cn'

export type AnswerVerdict = 'right' | 'wrong' | 'shown'

const TONE: Readonly<Record<AnswerVerdict, string>> = {
  right: 'text-success',
  wrong: 'text-destructive',
  shown: 'text-muted-foreground',
}

export const STAFF_TOP = 16
export const STAFF_GAP = 8
export const STAFF_HEIGHT = 82

export function StaffLines({ width, bar = false }: { width: number; bar?: boolean }) {
  return (
    <>
      {[0, 1, 2, 3, 4].map((line) => (
        <path
          key={line}
          d={`M0 ${STAFF_TOP + line * STAFF_GAP}H${width}`}
          stroke="currentColor"
          strokeWidth={0.8}
          opacity={0.5}
        />
      ))}
      {bar ? (
        <path
          d={`M${width - 0.6} ${STAFF_TOP}V${STAFF_TOP + 4 * STAFF_GAP}`}
          stroke="currentColor"
          strokeWidth={1}
          opacity={0.7}
        />
      ) : null}
    </>
  )
}

export function AnswerNotehead({
  x,
  y,
  verdict,
}: {
  x: number
  y: number
  verdict: AnswerVerdict
}) {
  return (
    <g className={cn(TONE[verdict])}>
      {verdict === 'wrong' ? (
        <path
          d={`M${x - 4.5} ${y - 4.5}L${x + 4.5} ${y + 4.5}M${x - 4.5} ${y + 4.5}L${x + 4.5} ${y - 4.5}`}
          stroke="currentColor"
          strokeWidth={2.2}
          strokeLinecap="round"
        />
      ) : (
        <ellipse
          cx={x}
          cy={y}
          rx={5.4}
          ry={3.9}
          transform={`rotate(-24 ${x} ${y})`}
          fill={verdict === 'right' ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth={1.7}
        />
      )}
    </g>
  )
}
