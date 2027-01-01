import { useEffect, useState, type PointerEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { dateOfDay, selectHistory, useProgress } from '@/entities/progress'
import { cn, useLocale } from '@piano/ui/lib'
import { shortDateSaid, weekdaySaid, localDay } from '@/shared/lib'
import { useShownLearner } from '@/shared/lib/account'
import { Group, ScreenHeader } from '@piano/ui'
import { historyDayId, RunRow, useToday } from '@/widgets/practice-days'
import { usePracticeTime } from '../model/format'
import { byDay, useHistoryDay, useRunLines } from '../model/runs'
import { NoHistory } from './HistoryPreview'

const DAYS = 30
const MINUTE = 60
const wholeMinutes = (seconds: number) => Math.floor(seconds / MINUTE)

function MonthChart() {
  const { t } = useTranslation('account')
  const locale = useLocale()
  const seconds = useProgress((state) => state.seconds)
  const today = useToday()
  const time = usePracticeTime()
  const [pointed, setPointed] = useState<number | null>(null)
  useEffect(() => {
    if (pointed === null) return
    const letGo = () => setPointed(null)
    document.addEventListener('pointerdown', letGo, true)
    return () => document.removeEventListener('pointerdown', letGo, true)
  }, [pointed])
  const dayOf = (back: number) => localDay(dateOfDay(today, -back))
  const month = Array.from({ length: DAYS }, (_, i) => {
    const day = dayOf(DAYS - 1 - i)
    return { day, seconds: seconds[day] ?? 0 }
  })
  const total = month.reduce((sum, day) => sum + day.seconds, 0)
  const before = Array.from({ length: DAYS }, (_, i) => seconds[dayOf(DAYS + i)] ?? 0).reduce(
    (sum, s) => sum + s,
    0,
  )
  const change = wholeMinutes(total) - wholeMinutes(before)
  const most = Math.max(...month.map((day) => day.seconds))
  const top = Math.max(30, Math.ceil(most / MINUTE / 30) * 30)
  const shown = pointed === null ? undefined : month[pointed]
  const pointAt = ({ clientX, currentTarget }: PointerEvent) => {
    const { left, width } = currentTarget.getBoundingClientRect()
    const at = Math.floor(((clientX - left) / width) * DAYS)
    setPointed(Math.min(DAYS - 1, Math.max(0, at)))
  }
  return (
    <div className="flex flex-col gap-4 card p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <p className="flex flex-col gap-1">
          <span className="text-2xl leading-tight font-semibold">
            {time(shown ? shown.seconds : total)}
          </span>
          <span className="text-sm text-muted-foreground">
            {shown ? weekdaySaid(dateOfDay(shown.day), locale) : t('profile.history.month')}
          </span>
        </p>
        {before >= MINUTE ? (
          <p className={cn('section-label', shown && 'invisible')}>
            {change === 0
              ? t('profile.history.same')
              : t(change > 0 ? 'profile.history.more' : 'profile.history.less', {
                  time: time(Math.abs(change) * MINUTE),
                })}
          </p>
        ) : null}
      </div>
      <div className="flex gap-2">
        <div
          aria-hidden
          className="-mt-[0.5em] flex h-[calc(--spacing(30)+1em)] flex-none flex-col justify-between text-right text-xs leading-none text-muted-foreground tabular-nums"
        >
          <span>{t('profile.history.minutes', { m: top })}</span>
          <span>{top / 2}</span>
          <span>0</span>
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <ol
            aria-label={t('profile.history.chart')}
            className="relative flex h-30 touch-pan-y items-end gap-0.5 line-b"
            onPointerDown={pointAt}
            onPointerMove={pointAt}
            onPointerLeave={({ pointerType }) => {
              if (pointerType === 'mouse') setPointed(null)
            }}
          >
            <span aria-hidden className="absolute inset-x-0 top-0 h-px bg-muted" />
            <span aria-hidden className="absolute inset-x-0 top-1/2 h-px bg-muted" />
            {month.map(({ day, seconds: played }, at) => (
              <li
                key={day}
                aria-label={t('profile.week.day', {
                  day: weekdaySaid(dateOfDay(day), locale),
                  time: time(played),
                })}
                className={cn(
                  'relative min-h-1 min-w-0 flex-1 rounded-t-[2px]',
                  played === 0
                    ? at === pointed
                      ? 'bg-muted-foreground'
                      : 'bg-border'
                    : at === (pointed ?? DAYS - 1)
                      ? 'bg-tint-orange-solid'
                      : 'bg-tint-orange-solid/60',
                )}
                style={{ height: `${(played / MINUTE / top) * 100}%` }}
              />
            ))}
          </ol>
          <div aria-hidden className="flex justify-between text-xs text-muted-foreground">
            <span>{shortDateSaid(dateOfDay(month[0]?.day ?? today), locale)}</span>
            <span>{shortDateSaid(dateOfDay(month[DAYS / 2]?.day ?? today), locale)}</span>
            <span>{t('profile.history.today')}</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export function HistoryPage() {
  const { t } = useTranslation('account')
  const learner = useShownLearner()
  const runs = useProgress(selectHistory)
  const lines = useRunLines()
  const dayName = useHistoryDay(useToday())
  const days = byDay(runs)
    .map(({ day, runs: kept }) => ({ day, lines: lines(kept) }))
    .filter(({ lines: shown }) => shown.length > 0)
  return (
    <div className="flex flex-col gap-2">
      <ScreenHeader column="at-every-size" title={t('profile.history.title')} back />
      <div className="page-column flex flex-col gap-6">
        <MonthChart />
        {days.length === 0 ? (
          <Group>
            <NoHistory />
          </Group>
        ) : (
          days.map(({ day, lines: shown }) => (
            <Group key={day} id={historyDayId(day)} title={dayName(day)}>
              {shown.map((line) => (
                <RunRow key={line.id} {...line} />
              ))}
            </Group>
          ))
        )}
        {learner === 'unknown' ? null : (
          <p className="text-center text-sm text-balance text-muted-foreground">
            {t(learner === 'guest' ? 'profile.history.kept' : 'profile.history.keptEverywhere')}
          </p>
        )}
      </div>
    </div>
  )
}
