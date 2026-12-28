import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { lastWeek, selectDays, useProgress } from '@/entities/progress'
import { selectDailyGoal, useSettings } from '@/entities/settings'
import { PracticeCalendar, useToday } from '@/widgets/practice-days'
import { usePracticeTime } from '../model/format'
import { ProfileSection } from './ProfileSection'

export function WeekCard() {
  const { t } = useTranslation('account')
  const days = useProgress(selectDays)
  const seconds = useProgress((state) => state.seconds)
  const today = useToday()
  const time = usePracticeTime()
  const goal = useSettings(selectDailyGoal)
  const week = lastWeek(days, today)
  const total = week.reduce((sum, { day }) => sum + (seconds[day] ?? 0), 0)
  const played = week.filter((day) => day.practised).length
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
        <PracticeCalendar span="week" title={t('profile.week.title')} />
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
