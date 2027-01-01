import { Repeat } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { printedBarNumber, type BarMarks } from '@piano/music'
import { isMistake, playedGroups, STEP_VERDICT, type ShownStep } from './mistake-bars'
import { VERDICT_INK, VERDICT_SHAPE } from './verdict-shape'

interface Bars {
  readonly first: number
  readonly last: number
}

export function RunBars({
  steps,
  marks,
  pickup,
  onLoop,
}: {
  steps: readonly ShownStep[]
  marks: readonly BarMarks[]
  pickup: boolean
  onLoop: (bars: Bars) => void
}) {
  const { t } = useTranslation('music')
  return (
    <div
      role="group"
      aria-label={t('run.bars')}
      className="grid grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-2"
    >
      {playedGroups(steps, pickup).map((group) => {
        const end = group.first + group.steps.length - 1
        const first = printedBarNumber(marks, group.first, pickup)
        const last = printedBarNumber(marks, end, pickup)
        const bars = first === last ? String(first) : t('run.barRange', { first, last })
        return (
          <button
            key={group.first}
            type="button"
            title={t('run.loopBars', { bars })}
            aria-label={t('run.barsSaid', {
              bars,
              slips: group.steps.filter(isMistake).length,
              pauses: group.steps.filter((step) => step === 'pause').length,
            })}
            onClick={() => onLoop({ first: group.first, last: end })}
            className="reacts flex min-h-15 flex-col justify-center gap-1 card px-3 py-2 text-start"
          >
            <span className="flex items-center justify-between gap-2 text-sm font-semibold tabular-nums">
              {t(first === last ? 'run.oneBar' : 'run.barsNamed', { bars })}
              <Repeat aria-hidden className="size-4 shrink-0 text-muted-foreground" />
            </span>
            <span
              aria-hidden
              className="grid auto-cols-[1rem] grid-flow-col gap-1 text-center leading-none font-semibold"
            >
              {group.steps.map((step, at) => (
                <span key={at} style={{ color: VERDICT_INK[STEP_VERDICT[step]] }}>
                  {VERDICT_SHAPE[STEP_VERDICT[step]]}
                </span>
              ))}
            </span>
          </button>
        )
      })}
    </div>
  )
}
