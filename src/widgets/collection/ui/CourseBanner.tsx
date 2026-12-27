import { cn } from '@piano/ui/lib'

const NOTES = [0, 1, 2, 3, 4, 5, 6] as const
const LINES_REACH = 2000

export function CourseBanner({ fill, ink }: { fill: string; ink: string }) {
  return (
    <div aria-hidden className={cn('h-33 overflow-hidden rounded-card picture-edge', fill, ink)}>
      <svg viewBox="42 26 340 80" className="size-full overflow-visible">
        <g className="stroke-current opacity-45" strokeWidth={1.6}>
          {[0, 1, 2, 3, 4].map((i) => (
            <line key={i} x1={-LINES_REACH} x2={LINES_REACH} y1={44 + i * 11} y2={44 + i * 11} />
          ))}
        </g>
        {NOTES.map((i) => {
          const x = 70 + i * 46
          const y = 88 - (i % 4) * 5.5
          return (
            <g key={i}>
              <ellipse
                cx={x}
                cy={y}
                rx={7.5}
                ry={5.6}
                transform={`rotate(-20 ${x} ${y})`}
                className="fill-current"
              />
              <line
                x1={x + 7}
                x2={x + 7}
                y1={y - 2}
                y2={y - 36}
                strokeWidth={1.6}
                className="stroke-current"
              />
            </g>
          )
        })}
      </svg>
    </div>
  )
}
