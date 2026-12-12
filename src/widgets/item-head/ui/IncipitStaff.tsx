import { useMemo } from 'react'
import { isPiece, type Entry } from '@/entities/piece'
import { cn } from '@/shared/lib'
import { incipitSteps } from '../model/incipit'

const LINES = [13, 17.5, 22, 26.5, 31]
const STEP = 2.25

export function IncipitStaff({
  entry,
  className,
  slot,
}: {
  entry: Entry
  className?: string
  slot?: string
}) {
  const steps = useMemo(() => (isPiece(entry) ? incipitSteps(entry) : []), [entry])
  const gap = steps.length > 1 ? 24 / (steps.length - 1) : 0
  return (
    <svg
      data-slot={slot}
      aria-hidden
      viewBox="0 0 44 44"
      className={cn('bg-(--print-paper) text-(--print-ink) picture-edge', className)}
    >
      {LINES.map((y) => (
        <path key={y} d={`M5 ${y}H39`} stroke="currentColor" strokeWidth={0.7} opacity={0.55} />
      ))}
      {steps.map((step, i) => {
        const x = 10 + i * gap
        const y = 22 - step * STEP
        return (
          <ellipse
            key={i}
            cx={x}
            cy={y}
            rx={2.6}
            ry={2}
            fill="currentColor"
            transform={`rotate(-20 ${x} ${y})`}
          />
        )
      })}
    </svg>
  )
}
