import { ItemPicture } from '@piano/ui/music'
import { Flame } from 'lucide-react'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import {
  badgesOf,
  practiceRecord,
  RESTS_KEPT,
  selectDays,
  streakOf,
  TIERS,
  useProgress,
} from '@/entities/progress'
import { useProfileFigures } from '@/features/progress'
import { Group, Row, ScreenHeader } from '@piano/ui'
import { PracticeCalendar, useToday } from '@/widgets/practice-days'

export function StreakPage() {
  const { t } = useTranslation('account')
  const days = useProgress(selectDays)
  const progress = useProgress((state) => state)
  const today = useToday()
  const { count: run, rests } = streakOf(days, today)
  const record = useMemo(() => practiceRecord(progress), [progress])
  const thisMonth = days.filter((day) => day.slice(0, 7) === today.slice(0, 7)).length
  const figures = useProfileFigures()
  const badge = badgesOf(figures).find((each) => each.id === 'streak')
  const toward = badge?.next ? Math.max(1, badge.next - run) : null
  const line =
    run === 0
      ? t('profile.streakPage.start')
      : !days.includes(today)
        ? t('profile.streakPage.keep')
        : toward && badge
          ? t('profile.streakPage.toward', {
              count: toward,
              tier: t(`profile.badges.tiers.${TIERS[badge.earned] ?? 'platinum'}`),
            })
          : t('profile.streakPage.counted')
  return (
    <div className="flex flex-col gap-2">
      <ScreenHeader column="until-laptop" title={t('profile.streakPage.title')} back />
      <div className="page-column flex flex-col gap-4">
        <section className="flex items-center gap-4 py-1 large-text:flex-col large-text:items-start">
          <ItemPicture
            picture={{ kind: 'icon', icon: Flame, paint: run > 0 ? 'sand' : 'plain' }}
            size="card"
          />
          <span className="flex min-w-0 flex-col gap-1">
            <span className="text-3xl/tight large-text:text-[9.5vw] font-semibold tracking-title">
              {t('profile.streakPage.days', { count: run })}
            </span>
            <span className="text-sm/snug text-pretty text-muted-foreground">{line}</span>
          </span>
        </section>
        <PracticeCalendar title={t('profile.streakPage.calendar')} />
        <Group label={t('profile.streakPage.title')}>
          <Row
            as="static"
            title={t('profile.streakPage.longest')}
            control={
              <span className="text-muted-foreground">
                {t('profile.achievements.days', { count: record.bestStreak })}
              </span>
            }
          />
          <Row
            as="static"
            title={t('profile.streakPage.month')}
            control={
              <span className="text-muted-foreground">
                {t('profile.achievements.days', { count: thisMonth })}
              </span>
            }
          />
          <Row
            as="static"
            title={t('profile.streakPage.rests')}
            info={t('profile.streakPage.restsInfo')}
            control={
              <span className="text-muted-foreground tabular-nums">
                {t('profile.streakPage.restsOf', { count: rests, max: RESTS_KEPT })}
              </span>
            }
          />
        </Group>
      </div>
    </div>
  )
}
