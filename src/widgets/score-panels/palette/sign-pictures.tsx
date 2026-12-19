import type { ReactNode } from 'react'
import type { BarMarkChoice } from '@/features/edit-score'

const SPACE = 6
const TOP = 8
const LINES = [0, 1, 2, 3, 4].map((line) => TOP + line * SPACE)
const WIDTH = 96
const HEIGHT = 40

function Staff({ children }: { children: ReactNode }) {
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      fill="currentColor"
      stroke="currentColor"
      className="h-full w-full max-w-28"
    >
      <g strokeWidth="0.7" opacity="0.45">
        {LINES.map((y) => (
          <line key={y} x1="2" x2={WIDTH - 2} y1={y} y2={y} />
        ))}
      </g>
      {children}
    </svg>
  )
}

const thin = (x: number) => <line x1={x} x2={x} y1={TOP} y2={TOP + 4 * SPACE} strokeWidth="1" />
const thick = (x: number) => (
  <rect x={x - 1.6} y={TOP} width="3.2" height={4 * SPACE} stroke="none" />
)
const dots = (x: number) => (
  <>
    <circle cx={x} cy={TOP + 1.5 * SPACE} r="1.4" stroke="none" />
    <circle cx={x} cy={TOP + 2.5 * SPACE} r="1.4" stroke="none" />
  </>
)
const ending = (n: string) => (
  <>
    <path
      d={`M${WIDTH / 2 - 16} ${TOP + 2 * SPACE} V${TOP - 5} H${WIDTH / 2 + 22}`}
      fill="none"
      strokeWidth="1"
    />
    <text x={WIDTH / 2 - 12} y={TOP + 4} fontSize="9" fontWeight="700" stroke="none">
      {n}
    </text>
  </>
)

const MID = WIDTH / 2

const BARLINES = {
  plain: thin(MID),
  double: (
    <>
      {thin(MID - 2)}
      {thin(MID + 2)}
    </>
  ),
  final: (
    <>
      {thin(MID - 3)}
      {thick(MID + 2)}
    </>
  ),
  repeatStart: (
    <>
      {thick(MID - 5)}
      {thin(MID - 0.5)}
      {dots(MID + 4)}
    </>
  ),
  repeatEnd: (
    <>
      {dots(MID - 4)}
      {thin(MID + 0.5)}
      {thick(MID + 5)}
    </>
  ),
  repeatBoth: (
    <>
      {dots(MID - 8)}
      {thin(MID - 3.5)}
      {thick(MID + 1)}
      {thin(MID + 5.5)}
      {dots(MID + 10)}
    </>
  ),
  heavy: thick(MID),
  heavyDouble: (
    <>
      {thick(MID - 2.5)}
      {thick(MID + 2.5)}
    </>
  ),
  tick: <line x1={MID} x2={MID} y1={TOP - SPACE / 2} y2={TOP + SPACE / 2} strokeWidth="1" />,
  short: <line x1={MID} x2={MID} y1={TOP + SPACE} y2={TOP + 3 * SPACE} strokeWidth="1" />,
  invisible: (
    <line
      x1={MID}
      x2={MID}
      y1={TOP}
      y2={TOP + 4 * SPACE}
      strokeWidth="1"
      strokeDasharray="1 3"
      opacity="0.4"
    />
  ),
  dashed: (
    <line x1={MID} x2={MID} y1={TOP} y2={TOP + 4 * SPACE} strokeWidth="1.2" strokeDasharray="3 2" />
  ),
  dotted: (
    <line
      x1={MID}
      x2={MID}
      y1={TOP + 0.6}
      y2={TOP + 4 * SPACE}
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeDasharray="0 3"
    />
  ),
  repeatTimes: (
    <>
      {dots(MID - 4)}
      {thin(MID + 0.5)}
      {thick(MID + 5)}
      <text x={MID + 9} y={TOP + 4} fontSize="9" fontWeight="700" stroke="none">
        ×
      </text>
    </>
  ),
  ending1: ending('1.'),
  ending2: ending('2.'),
  ending3: ending('3.'),
  ending4: ending('4.'),
} as const satisfies Partial<Record<BarMarkChoice, ReactNode>>

type BarlinePictured = keyof typeof BARLINES

export function BarlinePicture({ choice }: { choice: BarlinePictured }) {
  return <Staff>{BARLINES[choice]}</Staff>
}
