import { formatPercent, useLocale } from '@piano/ui/lib'
import { Link } from '@tanstack/react-router'
import { Gauge, Repeat } from 'lucide-react'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import type { Piece } from '@/entities/piece'
import { selectPractised, useProgress } from '@/entities/progress'
import type { StepId } from '@/entities/step'
import { nextStep, practiceSummary, useTakes, type NextStep } from '@/entities/take'
import { loopParam } from '@/features/playback'
import { LearnedRow } from '@/features/progress'
import type { Performance } from '@piano/music/arrangement'
import { printedBarNumber, opensOnPickup, type BarMarks, HANDS } from '@piano/music'
import { Group, ProgressBar, Button } from '@piano/ui'
import { monthDaySaid } from '@/shared/lib'

const ROW = 'flex min-h-12 items-center justify-between gap-3 px-4 py-2'

export function YourPractice({
  piece,
  step: learning,
  performance,
}: {
  piece: Piece
  step: StepId
  performance: Performance
}) {
  const pickup = opensOnPickup(performance.bars, performance.meter)
  const { t } = useTranslation('piece')
  const locale = useLocale()
  const { t: common } = useTranslation('common')
  const at = useProgress((state) => selectPractised(state)[piece.id])
  const best = useProgress((state) => state.songs[piece.id]?.best)
  const waitHands = HANDS.find((hands) => best?.[hands] !== undefined)
  const waitBest = waitHands ? best?.[waitHands] : undefined
  const all = useTakes((state) => state.takes)
  const takes = useMemo(() => all.filter((take) => take.pieceId === piece.id), [all, piece.id])
  const summary = useMemo(
    () => practiceSummary(performance, takes, piece.tempo),
    [performance, takes, piece.tempo],
  )
  const day = at ? monthDaySaid(at, locale) : null
  const step = summary ? nextStep(summary) : null
  const percent = (value: number) => formatPercent(locale, value)
  return (
    <div className="print:hidden">
      <Group level="section" title={t('practice.title')}>
        <LearnedRow step={learning} />
        {at || takes.length > 0 ? (
          <dl className="flex flex-col line-t rows-line">
            {day ? (
              <div className={ROW}>
                <dt className="font-medium">{t('practice.last')}</dt>
                <dd className="text-muted-foreground">{day}</dd>
              </div>
            ) : null}
            {waitHands && waitBest !== undefined ? (
              <div className={ROW}>
                <dt className="font-medium">{t('practice.wait')}</dt>
                <dd className="text-muted-foreground tabular-nums">
                  {t('practice.waitBest', {
                    percent: percent(waitBest),
                    hands: common(`hands.${waitHands}`),
                  })}
                </dd>
              </div>
            ) : null}
            {takes.length > 0 ? (
              <div className={ROW}>
                <dt className="font-medium">{t('practice.takes')}</dt>
                <dd className="text-muted-foreground tabular-nums">
                  {t('practice.takeCount', { count: takes.length })}
                </dd>
              </div>
            ) : null}
            {summary ? (
              <>
                <ShareRow
                  label={t('practice.lastTake')}
                  value={summary.last}
                  said={percent}
                  solid
                />
                <ShareRow label={t('practice.bestTake')} value={summary.best} said={percent} />
                <div className="flex flex-col gap-2 px-4 py-3">
                  <dt className="font-medium">{t('practice.bars')}</dt>
                  <dd>
                    <ol className="flex h-9 items-end gap-0.5">
                      {summary.bars.map((share, bar) => (
                        <li
                          key={bar}
                          className={
                            share === null
                              ? 'h-1 min-w-0 flex-1 bg-muted'
                              : 'min-w-0 flex-1 bg-muted-foreground'
                          }
                          style={
                            share === null ? undefined : { height: `${Math.max(12, share * 100)}%` }
                          }
                        >
                          <span className="sr-only">
                            {share === null
                              ? t('practice.barNone', {
                                  bar: printedBarNumber(performance.bars, bar, pickup),
                                })
                              : t('practice.barSaid', {
                                  bar: printedBarNumber(performance.bars, bar, pickup),
                                  percent: percent(Math.round(share * 100)),
                                })}
                          </span>
                        </li>
                      ))}
                    </ol>
                  </dd>
                </div>
              </>
            ) : null}
          </dl>
        ) : null}
        {step ? (
          <StepLink piece={piece} step={step} bars={performance.bars} pickup={pickup} />
        ) : null}
      </Group>
    </div>
  )
}

function ShareRow({
  label,
  value,
  said,
  solid = false,
}: {
  label: string
  value: number
  said: (value: number) => string
  solid?: boolean
}) {
  const { t } = useTranslation('piece')
  return (
    <div className={ROW}>
      <dt className="shrink-0 font-medium">{label}</dt>
      <dd className="flex min-w-0 flex-1 items-center justify-end gap-3">
        <ProgressBar
          done={value}
          total={100}
          label={label}
          said={t('practice.share', { percent: said(value) })}
          tone={solid ? 'ink' : 'soft'}
          className="max-w-40"
        />
        <span className="w-12 text-end text-muted-foreground tabular-nums">{said(value)}</span>
      </dd>
    </div>
  )
}

function StepLink({
  piece,
  step,
  bars,
  pickup,
}: {
  piece: Piece
  step: NextStep
  bars: readonly BarMarks[]
  pickup: boolean
}) {
  const { t } = useTranslation('piece')
  const locale = useLocale()
  const speed = formatPercent(locale, Math.round(step.speed * 100))
  const tempo = Math.round(piece.tempo * step.speed)
  const label =
    step.kind === 'tempo'
      ? t('practice.next.tempo', { speed })
      : step.bars.first === step.bars.last
        ? t('practice.next.loopOne', {
            bar: printedBarNumber(bars, step.bars.first, pickup),
            speed,
          })
        : t('practice.next.loop', {
            bars: `${printedBarNumber(bars, step.bars.first, pickup)}–${printedBarNumber(bars, step.bars.last, pickup)}`,
            speed,
          })
  return (
    <div className="p-3">
      <Button
        tone="outline"
        className="w-full"
        icon={step.kind === 'loop' ? Repeat : Gauge}
        render={
          <Link
            to="/play/$pieceId"
            params={{ pieceId: piece.id }}
            search={step.kind === 'loop' ? { tempo, loop: loopParam(step.bars) } : { tempo }}
          />
        }
      >
        {label}
      </Button>
    </div>
  )
}
