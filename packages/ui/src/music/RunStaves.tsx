import type { StaffStep } from '@piano/music'
import { useMemo, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Group } from '../Group'
import { LAPTOP, useElementSize, useMediaQuery } from '../lib'
import { STEP_VERDICT, type RunStep } from './mistake-bars'
import { RunStaff } from './RunStaff'
import { SheetStatus } from './score/SheetStatus'
import { VERDICT_INK, VERDICT_SHAPE } from './verdict-shape'

const CLEF_WIDTH = 34
const STAFF_SCALE = 0.8
const CHORD_WIDTH = { phone: 76, laptop: 116 } as const
const MOST_IN_LINE = { phone: 4, laptop: 6 } as const

function Mark({ step }: { step: RunStep }) {
  const { t } = useTranslation('account')
  const mark = STEP_VERDICT[step]
  const word = t(`profile.history.result.${step}`)
  return (
    <span className="font-semibold" style={{ color: VERDICT_INK[mark] }}>
      {step === 'clean' ? (
        <>
          <span aria-hidden>{VERDICT_SHAPE[mark]}</span>
          <span className="sr-only">{word}</span>
        </>
      ) : (
        word
      )}
    </span>
  )
}

export function RunStaves({
  chords,
  steps,
}: {
  chords: readonly (readonly StaffStep[])[]
  steps: readonly RunStep[]
}) {
  const { t } = useTranslation('account')
  const size = useMediaQuery(LAPTOP) ? 'laptop' : 'phone'
  const staves = useRef<HTMLDivElement>(null)
  const { width } = useElementSize(staves)
  const perLine =
    width > 0
      ? Math.min(
          MOST_IN_LINE[size],
          Math.max(1, Math.floor((width - CLEF_WIDTH) / CHORD_WIDTH[size])),
        )
      : MOST_IN_LINE[size]
  const lines = useMemo(
    () =>
      Array.from({ length: Math.ceil(chords.length / perLine) }, (_, at) => ({
        start: at * perLine,
        line: chords.slice(at * perLine, (at + 1) * perLine),
      })),
    [chords, perLine],
  )
  return (
    <Group surface="bare" title={t('profile.history.result.run')}>
      <div ref={staves} className="flex min-w-0 flex-col gap-1">
        <SheetStatus>
          {lines.map(({ start, line }) => (
            <RunStaff
              key={start}
              chords={line}
              width={CLEF_WIDTH + CHORD_WIDTH[size] * line.length}
              scale={STAFF_SCALE}
              marks={steps.slice(start, start + perLine).map((step, index) => (
                <Mark key={index} step={step} />
              ))}
            />
          ))}
        </SheetStatus>
      </div>
    </Group>
  )
}
