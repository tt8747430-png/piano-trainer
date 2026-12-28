import type { ReactNode } from 'react'
import {
  CLEF_FORMS,
  letterIndex,
  type MeterSymbol,
  type SpelledNote,
  type TimeSignature,
} from '@piano/music'
import { clefSmufl } from './smufl/clef'
import { SmuflPath, TimeSignatureSign } from './smufl/SmuflSign'

export const SHORT_STAFF_SPACE = 6

export function ShortStaff({
  width,
  height,
  top,
  label,
  className,
  children,
}: {
  width: number
  height: number
  top: number
  label?: string | undefined
  className: string
  children: ReactNode
}) {
  return (
    <svg
      {...(label === undefined ? { 'aria-hidden': true } : { role: 'img', 'aria-label': label })}
      viewBox={`0 0 ${width} ${height}`}
      fill="currentColor"
      stroke="currentColor"
      className={className}
    >
      <g strokeWidth="0.6" opacity="0.45">
        {[0, 1, 2, 3, 4].map((line) => (
          <line
            key={line}
            x1="2"
            x2={width - 2}
            y1={top + line * SHORT_STAFF_SPACE}
            y2={top + line * SHORT_STAFF_SPACE}
          />
        ))}
      </g>
      {children}
    </svg>
  )
}

const SHARP_STEPS = [0, 3, -1, 2, 5, 1, 4] as const
const FLAT_STEPS = [4, 1, 5, 2, 6, 3, 7] as const
export const SIGNATURE_STEP = SHORT_STAFF_SPACE * 1.15

export function SignatureGlyphs({ count, x, top }: { count: number; x: number; top: number }) {
  const steps = (count > 0 ? SHARP_STEPS : FLAT_STEPS).slice(0, Math.abs(count))
  return (
    <>
      {steps.map((step, i) => (
        <SmuflPath
          key={step}
          name={count > 0 ? 'accidentalSharp' : 'accidentalFlat'}
          x={x + i * SIGNATURE_STEP}
          y={top + (step * SHORT_STAFF_SPACE) / 2}
          space={SHORT_STAFF_SPACE}
        />
      ))}
    </>
  )
}

const STAFF_CLEF = CLEF_FORMS.treble
const STAFF_WIDTH = 104
const STAFF_TOP = 14

function TrebleStaff({ children }: { children: ReactNode }) {
  return (
    <ShortStaff width={STAFF_WIDTH} height={54} top={STAFF_TOP} className="h-auto w-[34cqw]">
      <SmuflPath
        name={clefSmufl('treble')}
        x={6}
        y={STAFF_TOP + (5 - STAFF_CLEF.line) * SHORT_STAFF_SPACE}
        space={SHORT_STAFF_SPACE}
      />
      {children}
    </ShortStaff>
  )
}

export function KeyStaff({ count }: { count: number }) {
  return (
    <TrebleStaff>
      <SignatureGlyphs count={count} x={30} top={STAFF_TOP} />
    </TrebleStaff>
  )
}

const MIDDLE = 62

export function TimeStaff({ time, symbol }: { time: TimeSignature; symbol: MeterSymbol | null }) {
  return (
    <TrebleStaff>
      <TimeSignatureSign
        count={time.count}
        unit={time.unit}
        symbol={symbol}
        x={MIDDLE}
        y={STAFF_TOP + 2 * SHORT_STAFF_SPACE}
        space={SHORT_STAFF_SPACE}
      />
    </TrebleStaff>
  )
}

const MIDDLE_C_STEP = 10
const LEDGER = 6.5

export function NoteStaff({ of }: { of: SpelledNote }) {
  const step = MIDDLE_C_STEP - letterIndex(of.letter)
  const y = STAFF_TOP + (step * SHORT_STAFF_SPACE) / 2
  return (
    <TrebleStaff>
      {step === MIDDLE_C_STEP ? (
        <line x1={MIDDLE - LEDGER} x2={MIDDLE + LEDGER} y1={y} y2={y} strokeWidth="0.8" />
      ) : null}
      {of.accidental !== 0 ? (
        <SmuflPath
          name={of.accidental > 0 ? 'accidentalSharp' : 'accidentalFlat'}
          x={MIDDLE - 13}
          y={y}
          space={SHORT_STAFF_SPACE}
        />
      ) : null}
      <ellipse
        cx={MIDDLE}
        cy={y}
        rx={4}
        ry={2.8}
        transform={`rotate(-24 ${MIDDLE} ${y})`}
        stroke="none"
      />
    </TrebleStaff>
  )
}
