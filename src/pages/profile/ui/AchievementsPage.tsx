import { Group, PAINT, ScreenHeader, type Paint } from '@piano/ui'
import { cn } from '@piano/ui/lib'
import { useParams } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { badgesOf, isMilestoneId, levelOf, useProgress } from '@/entities/progress'
import { useProfileFigures } from '@/features/progress'
import { useDayName } from '../model/format'
import { useMilestones } from '../model/use-milestones'
import { MilestoneRow } from './AchievementsPreview'
import { BadgeRow } from './BadgeRow'
import { MilestoneMark } from './marks'
import { WayToEarn } from './WayToEarn'

interface PersonalRecord {
  readonly label: string
  readonly value: string
  readonly reached: boolean
  readonly paint: Paint
}

export function AchievementsPage() {
  const { t } = useTranslation('account')
  const figures = useProfileFigures()
  const earned = useProgress((state) => state.earned)
  const milestones = useMilestones()
  const records: readonly PersonalRecord[] = [
    {
      label: t('profile.achievements.level'),
      value: String(levelOf(figures.practiceSeconds)),
      reached: levelOf(figures.practiceSeconds) > 0,
      paint: 'lilac',
    },
    {
      label: t('profile.achievements.longestStreak'),
      value: t('profile.achievements.days', { count: figures.bestStreak }),
      reached: figures.bestStreak > 0,
      paint: 'sand',
    },
    {
      label: t('profile.achievements.bestAccuracy'),
      value:
        figures.bestAccuracy > 0
          ? t('profile.achievements.percent', { percent: figures.bestAccuracy })
          : '—',
      reached: figures.bestAccuracy > 0,
      paint: 'grass',
    },
    {
      label: t('profile.achievements.daysPractised'),
      value: String(figures.daysPractised),
      reached: figures.daysPractised > 0,
      paint: 'sky',
    },
  ]
  return (
    <div className="flex flex-col gap-2">
      <ScreenHeader column="at-every-size" title={t('profile.achievements.title')} back />
      <div className="page-column flex flex-col gap-8">
        <Group level="section" surface="bare" title={t('profile.achievements.records')}>
          <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {records.map(({ label, value, reached, paint }) => (
              <div
                key={label}
                className={cn(
                  'flex min-w-0 flex-col-reverse justify-end gap-1 rounded-card px-4 py-3 picture-edge',
                  reached
                    ? cn(PAINT[paint].full, 'text-ink')
                    : cn(PAINT[paint].fill, PAINT[paint].ink),
                )}
              >
                <dt className="text-sm leading-tight font-medium text-pretty">{label}</dt>
                <dd className="text-3xl large-text:text-[8vw] leading-tight font-semibold text-balance tabular-nums">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </Group>
        <Group level="section" title={t('profile.badges.title')}>
          {badgesOf(figures, earned).map((badge) => (
            <BadgeRow key={badge.id} badge={badge} />
          ))}
        </Group>
        <Group
          level="section"
          title={t('profile.achievements.milestones')}
          action={
            <span className="text-sm text-muted-foreground">
              {t('profile.achievements.milestonesSay')}
            </span>
          }
        >
          {milestones.map((milestone) => (
            <MilestoneRow key={milestone.id} {...milestone} />
          ))}
        </Group>
      </div>
    </div>
  )
}

export function AchievementPage() {
  const { t } = useTranslation('account')
  const { achievementId } = useParams({ from: '/shell/profile/achievements/$achievementId' })
  const earned = useProgress((state) => state.earned)
  const dayName = useDayName()
  if (!isMilestoneId(achievementId)) return null
  const day = earned[achievementId] ?? null
  const name = t(`profile.achievements.names.${achievementId}`)
  return (
    <div className="flex flex-col gap-2">
      <ScreenHeader column="at-every-size" title={name} back />
      <div className="page-column flex flex-col gap-6">
        <section className="flex flex-col items-center gap-2 text-center">
          <MilestoneMark id={achievementId} earned={day !== null} size="hero" />
          <p className="text-sm text-muted-foreground">
            {day
              ? t('profile.achievements.earned', { date: dayName(day) })
              : t('profile.achievements.notEarned')}
          </p>
        </section>
        <WayToEarn of={achievementId} earned={day !== null}>
          {t(`profile.achievements.ways.${achievementId}`)}
        </WayToEarn>
      </div>
    </div>
  )
}
