const PAPER_LINES = [0, 1, 2, 3, 4]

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
