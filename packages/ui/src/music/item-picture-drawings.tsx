const PAPER_LINES = [0, 1, 2, 3, 4]
const STAFF_LINES = [13, 17.5, 22, 26.5, 31]
const STEP = 2.25

function Page({ x, y, turn }: { x: number; y: number; turn: number }) {
  return (
    <g transform={`rotate(${turn} ${x + 12} ${y + 15})`}>
      <rect
        x={x}
        y={y}
        width="24"
        height="30"
        rx="3"
        className="fill-card stroke-foreground"
        strokeOpacity={0.18}
      />
      {PAPER_LINES.map((line) => (
        <path
          key={line}
          d={`M${x + 4} ${y + 12 + line * 3}H${x + 20}`}
          className="stroke-foreground"
          strokeWidth={0.6}
          opacity={0.45}
        />
      ))}
    </g>
  )
}

export function PagesDrawing() {
  return (
    <svg viewBox="0 0 44 44" className="size-full">
      <Page x={6} y={9} turn={-10} />
      <Page x={14} y={7} turn={8} />
    </svg>
  )
}

export function NotesDrawing({ steps }: { steps: readonly number[] }) {
  const gap = steps.length > 1 ? 24 / (steps.length - 1) : 0
  return (
    <svg
      viewBox="0 0 44 44"
      className="size-full rounded-[inherit] bg-(--print-paper) text-(--print-ink) picture-edge"
    >
      {STAFF_LINES.map((y) => (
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
