import { cn } from '@piano/ui/lib'

const HEAD = { rx: 3.5, ry: 2.5 }
const BOX = { width: 16, height: 26 }
const STEP = HEAD.ry
const SECOND_SHIFT = HEAD.rx * 1.7

export function InversionGlyph({
  notes,
  inversion,
  className,
}: {
  notes: number
  inversion: number
  className?: string
}) {
  const size = Math.min(Math.max(notes, 3), 4)
  const stack = Array.from({ length: size }, (_, tone) => ({
    root: tone === 0,
    step: tone * 2 + (tone < inversion ? 7 : 0),
  })).sort((a, b) => a.step - b.step)
  const lowest = stack[0]?.step ?? 0
  const span = ((stack.at(-1)?.step ?? 0) - lowest) * STEP
  const foot = (BOX.height + span) / 2
  const left = (BOX.width - SECOND_SHIFT) / 2
  return (
    <svg
      viewBox={`0 0 ${BOX.width} ${BOX.height}`}
      aria-hidden
      className={cn('h-8 w-5 shrink-0', className)}
    >
      {stack.map(({ root, step }, i) => {
        const beside = i > 0 && step - (stack[i - 1]?.step ?? step) === 1
        const cx = left + (beside ? SECOND_SHIFT : 0)
        const cy = foot - (step - lowest) * STEP
        return (
          <ellipse
            key={step}
            cx={cx}
            cy={cy}
            rx={HEAD.rx}
            ry={HEAD.ry}
            transform={`rotate(-20 ${cx} ${cy})`}
            className={root ? 'fill-role-root' : 'fill-current'}
          />
        )
      })}
    </svg>
  )
}
