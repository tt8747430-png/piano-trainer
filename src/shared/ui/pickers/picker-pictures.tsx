import type { ReactNode } from 'react'
import { CLEF_FORMS, type Clef } from '@/shared/lib/music'
import { clefSmufl, SMUFL, SmuflPath } from '../smufl'

const SPACE = 6

function ShortStaff({
  width,
  height,
  top,
  className,
  children,
}: {
  width: number
  height: number
  top: number
  className: string
  children: ReactNode
}) {
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${width} ${height}`}
      fill="currentColor"
      stroke="currentColor"
      className={className}
    >
      <g strokeWidth="0.6" opacity="0.45">
        {[0, 1, 2, 3, 4].map((line) => (
          <line key={line} x1="2" x2={width - 2} y1={top + line * SPACE} y2={top + line * SPACE} />
        ))}
      </g>
      {children}
    </svg>
  )
}

const SHARP_STEPS = [0, 3, -1, 2, 5, 1, 4] as const
const FLAT_STEPS = [4, 1, 5, 2, 6, 3, 7] as const

function SignatureGlyphs({ count, x, top }: { count: number; x: number; top: number }) {
  const steps = (count > 0 ? SHARP_STEPS : FLAT_STEPS).slice(0, Math.abs(count))
  const each = SPACE * 1.15
  return (
    <>
      {steps.map((step, i) => (
        <SmuflPath
          key={step}
          name={count > 0 ? 'accidentalSharp' : 'accidentalFlat'}
          x={x + i * each}
          y={top + (step * SPACE) / 2}
          space={SPACE}
        />
      ))}
    </>
  )
}

export function SignatureSigns({ count }: { count: number }) {
  const width = 60
  const top = 10
  const signs = Math.abs(count)
  const x = width / 2 - (signs * SPACE * 1.15) / 2 + 0.6
  return (
    <ShortStaff width={width} height={38} top={top} className="h-9 w-full max-w-15">
      <SignatureGlyphs count={count} x={x} top={top} />
    </ShortStaff>
  )
}

const STAFF_CLEF = CLEF_FORMS.treble
const STAFF_WIDTH = 104
const STAFF_TOP = 14

export function KeyStaff({ count }: { count: number }) {
  return (
    <ShortStaff width={STAFF_WIDTH} height={54} top={STAFF_TOP} className="h-auto w-[34cqw]">
      <SmuflPath
        name={clefSmufl('treble')}
        x={6}
        y={STAFF_TOP + (5 - STAFF_CLEF.line) * SPACE}
        space={SPACE}
      />
      <SignatureGlyphs count={count} x={30} top={STAFF_TOP} />
    </ShortStaff>
  )
}

const CLEF_TOP = 14
const CLEF_WIDTH = 40
const CLEF_HEIGHT = 56

export function ClefSign({ clef }: { clef: Clef }) {
  const name = clefSmufl(clef)
  const { line } = CLEF_FORMS[clef]
  const y = CLEF_TOP + (5 - line) * SPACE
  const [left, , right] = SMUFL[name].box
  const half = ((left + right) / 2) * (SPACE / 250)
  return (
    <ShortStaff
      width={CLEF_WIDTH}
      height={CLEF_HEIGHT}
      top={CLEF_TOP}
      className="h-12 w-full max-w-12"
    >
      <SmuflPath name={name} x={CLEF_WIDTH / 2 - half} y={y} space={SPACE} />
    </ShortStaff>
  )
}
