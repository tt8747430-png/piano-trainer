import { Link } from '@tanstack/react-router'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { dateOfDay, lastWeek, selectDays, useProgress } from '@/entities/progress'
import { selectDailyGoal, useSettings } from '@/entities/settings'
import { useLocale } from '@piano/ui/lib'
import { WeekKeys } from '@piano/ui/music'
import { formatLocale, weekdayMark } from '@/shared/lib'
import { useToday } from '@/widgets/practice-days'
import { usePracticeTime } from '../model/format'
import { ProfileSection } from './ProfileSection'

const LEAST_SHARE = 0.06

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
  const full = goal > 0 ? goal : Math.max(1, ...week.map((day) => day.minutes))
  const named = new Intl.DateTimeFormat(formatLocale(locale), { weekday: 'long' })
  const note =
    played === 0
      ? t('profile.week.empty')
      : goal > 0
        ? t('profile.week.goal', { time: time(goal * 60) })
        : null
  return (
    <ProfileSection
      fold="week"
      title={t('profile.week.title')}
      aside={
        <span className="text-sm text-muted-foreground tabular-nums">
          {t('profile.week.summary', { time: time(total), days: played })}
        </span>
      }
    >
      <div className="relative flex flex-col gap-3 card p-4 transition-colors duration-quick has-[>a:hover]:duration-0 has-[>a:hover]:bg-muted lg:justify-center">
        <WeekKeys
          days={week.map(({ day, practised, minutes }) => ({
            id: day,
            letter: weekdayMark(dateOfDay(day), locale),
            said: t('profile.week.day', {
              day: named.format(dateOfDay(day)),
              time: time(minutes * 60),
            }),
            figure: minutes >= 1 ? String(Math.floor(minutes)) : null,
            share: practised || minutes > 0 ? Math.max(LEAST_SHARE, minutes / full) : 0,
            today: day === today,
          }))}
        />
        {note ? (
          <p className="text-sm text-pretty text-muted-foreground tabular-nums">{note}</p>
        ) : null}
        <Link
          to="/profile/streak"
          aria-label={t('profile.week.title')}
          className="absolute inset-0 z-2 rounded-[inherit] focus-visible:-outline-offset-3"
        />
      </div>
    </ProfileSection>
  )
}
