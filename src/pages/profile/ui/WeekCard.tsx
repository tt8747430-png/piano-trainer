import { Link } from '@tanstack/react-router'
import type { CSSProperties } from 'react'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { dateOfDay, lastWeek, selectDays, useProgress } from '@/entities/progress'
import { selectDailyGoal, useSettings } from '@/entities/settings'
import { useLocale } from '@/shared/i18n'
import { cn } from '@piano/ui/lib'
import { formatLocale, weekdayMark } from '@/shared/lib'
import { useToday } from '@/widgets/practice-days'
import { usePracticeTime } from '../model/format'
import { ProfileSection } from './ProfileSection'

const STEPS = [5, 10, 15, 20, 30, 45, 60, 90, 120, 180, 240] as const

export function WeekCard() {
  const { t } = useTranslation('account')
  const locale = useLocale()
  const days = useProgress(selectDays)
  const seconds = useProgress((state) => state.seconds)
  const today = useToday()
  const time = usePracticeTime()
  const goal = useSettings(selectDailyGoal)
  const week = useMemo(
    () =>
      lastWeek(days, today).map(({ day, practised }) => ({
        day,
        practised,
        minutes: (seconds[day] ?? 0) / 60,
      })),
    [days, seconds, today],
  )
  const total = week.reduce((sum, day) => sum + day.minutes * 60, 0)
  const played = week.filter((day) => day.practised).length
  const most = Math.max(goal, ...week.map((day) => day.minutes))
  const step = STEPS.find((each) => each * 2 >= most) ?? STEPS.at(-1) ?? 240
  const named = new Intl.DateTimeFormat(formatLocale(locale), { weekday: 'long' })
  return (
    <ProfileSection
      fold="week"
      title={t('profile.week.title')}
      aside={
        <span className="text-subhead text-muted-foreground tabular-nums">
          {t('profile.week.summary', { time: time(total), days: played })}
        </span>
      }
    >
      <div className="relative flex flex-col card px-4 pt-3.5 pb-3 transition-colors duration-quick has-[>a:hover]:duration-0 has-[>a:hover]:bg-muted lg:justify-center">
        <div className="relative flex gap-2 [--chart-h:4.5rem] [--chart-top:calc(var(--chart-h)-0.5rem)] lg:[--chart-h:9.375rem] lg:[--chart-top:calc(var(--chart-h)-0.375rem)]">
          <div
            aria-hidden
            className="relative h-(--chart-h) w-5 shrink-0 large-text:hidden text-right text-xs leading-3 text-muted-foreground tabular-nums"
          >
            <span className="absolute right-0 bottom-[calc(var(--chart-top)-6px)]">{step * 2}</span>
            <span className="absolute right-0 bottom-[calc(var(--chart-top)/2-6px)]">{step}</span>
            <span className="absolute right-0 -bottom-1.5">0</span>
          </div>
          <div className="relative flex min-w-0 flex-1 flex-col gap-2">
            {played === 0 ? (
              <p className="absolute inset-x-0 top-0 z-2 grid h-(--chart-h) place-items-center text-center text-sm text-pretty text-muted-foreground">
                <span className="bg-card px-2">{t('profile.week.empty')}</span>
              </p>
            ) : null}
            <ol className="relative flex h-(--chart-h) items-end gap-2 large-text:gap-0.5 line-b">
              <span
                aria-hidden
                className="absolute inset-x-0 bottom-[calc(var(--chart-top)/2)] h-px bg-muted"
              />
              <span aria-hidden className="absolute inset-x-0 bottom-(--chart-top) h-px bg-muted" />
              {goal > 0 ? (
                <span
                  aria-hidden
                  className="absolute inset-x-0 z-1 border-t-[1.5px] border-dashed border-muted-foreground"
                  style={
                    {
                      bottom: `calc(var(--chart-top) * ${goal / (step * 2)})`,
                    } satisfies CSSProperties
                  }
                />
              ) : null}
              {week.map((day) => (
                <li
                  key={day.day}
                  aria-label={t('profile.week.day', {
                    day: named.format(dateOfDay(day.day)),
                    time: time(day.minutes * 60),
                  })}
                  className="relative flex h-full flex-1 items-end"
                >
                  <span
                    aria-hidden
                    className={cn(
                      'w-full rounded-t-[2px]',
                      day.minutes > 0
                        ? day.day === today
                          ? 'bg-played'
                          : 'bg-practised-day'
                        : day.practised
                          ? 'h-1 bg-practised-day'
                          : 'h-0.5 bg-muted',
                    )}
                    style={
                      day.minutes > 0
                        ? ({
                            height: `calc(var(--chart-top) * ${Math.min(1.1, day.minutes / (step * 2))})`,
                          } satisfies CSSProperties)
                        : undefined
                    }
                  />
                </li>
              ))}
            </ol>
            <ol
              aria-hidden
              className="flex gap-2 text-center text-xs text-muted-foreground large-text:gap-0.5"
            >
              {week.map((day) => (
                <li
                  key={day.day}
                  className={cn('flex-1', day.day === today && 'font-semibold text-foreground')}
                >
                  {weekdayMark(dateOfDay(day.day), locale)}
                </li>
              ))}
            </ol>
            {goal > 0 ? (
              <p className="flex items-center justify-end gap-1.5 text-xs text-muted-foreground tabular-nums">
                <span aria-hidden className="w-4 border-t-[1.5px] border-dashed border-current" />
                {t('profile.week.goal', { time: time(goal * 60) })}
              </p>
            ) : null}
          </div>
        </div>
        <Link
          to="/profile/streak"
          aria-label={t('profile.week.title')}
          className="absolute inset-0 z-2 rounded-[inherit] focus-visible:-outline-offset-3"
        />
      </div>
    </ProfileSection>
  )
}
