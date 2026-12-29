import { useTranslation } from 'react-i18next'
import { printedBarNumber } from '@piano/music'
import { STEP_VERDICT, type ShownStep } from './mistake-bars'
import { VERDICT_INK, VERDICT_SHAPE } from './verdict-shape'

const GROUP = 4

interface Bars {
  readonly first: number
  readonly last: number
}

export function RunBars({
  steps,
  pickup,
  onLoop,
}: {
  steps: readonly ShownStep[]
  pickup: boolean
  onLoop: (bars: Bars) => void
}) {
  const { t } = useTranslation('music')
  const lead = pickup ? 1 : 0
  const groups = Array.from(
    { length: Math.max(1, Math.ceil((steps.length - lead) / GROUP)) },
    (_, i): Bars => ({
      first: i === 0 ? 0 : i * GROUP + lead,
      last: Math.min(steps.length, (i + 1) * GROUP + lead) - 1,
    }),
  ).filter(({ first, last }) => steps.slice(first, last + 1).some((step) => step !== 'unplayed'))
  return (
    <div
      role="group"
      aria-label={t('run.bars')}
      className="grid grid-cols-[repeat(auto-fill,minmax(7.5rem,1fr))] gap-2"
    >
      {groups.map((group) => {
        const first = printedBarNumber([], group.first, pickup)
        const last = printedBarNumber([], group.last, pickup)
        const bars = first === last ? String(first) : t('run.barRange', { first, last })
        const shown = steps.slice(group.first, group.last + 1)
        return (
          <button
            key={group.first}
            type="button"
            title={t('run.loopBars', { bars })}
            aria-label={t('run.barsSaid', {
              bars,
              slips: shown.filter((step) => step === 'slip').length,
              pauses: shown.filter((step) => step === 'pause').length,
            })}
            onClick={() => onLoop(group)}
            className="reacts flex min-h-15 flex-col justify-center gap-1 card px-3 py-2 text-start"
          >
            <span className="text-sm font-semibold tabular-nums">{bars}</span>
            <span
              aria-hidden
              className="grid auto-cols-[1rem] grid-flow-col gap-1 text-center leading-none font-semibold"
            >
              {shown.map((step, at) => (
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
