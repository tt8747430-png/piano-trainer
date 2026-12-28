import { BackButton, Group, PAINT, ScreenHeader, type Paint } from '@piano/ui'
import { cn } from '@piano/ui/lib'
import { useParams } from '@tanstack/react-router'
import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import { isMilestoneId, levelOf, useProgress } from '@/entities/progress'
import { useProfileFigures } from '@/features/progress'
import { useDayName } from '../model/format'
import { useMilestones } from '../model/use-milestones'
import { MilestoneRow } from './AchievementsPreview'
import { MilestoneMark } from './marks'

interface PersonalRecord {
  readonly label: string
  readonly value: string
  readonly reached: boolean
  readonly paint: Paint
}

export function AchievementsPage() {
  const { t } = useTranslation('account')
  const recordsId = useId()
  const milestonesId = useId()
  const figures = useProfileFigures()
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
      <ScreenHeader column="always" title={t('profile.achievements.title')} back={<BackButton />} />
      <div className="page-column flex flex-col gap-8">
        <section aria-labelledby={recordsId} className="flex flex-col gap-3">
          <h2 id={recordsId} className="font-sans text-xl font-semibold">
            {t('profile.achievements.records')}
          </h2>
          <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {records.map(({ label, value, reached, paint }) => (
              <div
                key={label}
                className={cn(
                  'flex min-w-0 flex-col-reverse justify-end gap-0.5 rounded-card px-4 py-3 picture-edge',
                  reached
                    ? cn(PAINT[paint].full, 'text-ink')
                    : cn(PAINT[paint].fill, PAINT[paint].ink),
                )}
              >
                <dt className="text-sm leading-natural font-medium text-pretty">{label}</dt>
                <dd className="font-sans text-3xl leading-natural font-semibold text-balance tabular-nums">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </section>
        <section aria-labelledby={milestonesId} className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between gap-x-3 large-text:flex-wrap">
            <h2 id={milestonesId} className="font-sans text-xl font-semibold">
              {t('profile.achievements.milestones')}
            </h2>
            <p className="text-sm text-muted-foreground">
              {t('profile.achievements.milestonesSay')}
            </p>
          </div>
          <Group>
            {milestones.map((milestone) => (
              <MilestoneRow key={milestone.id} {...milestone} />
            ))}
          </Group>
        </section>
      </div>
    </div>
  )
}

export function AchievementPage() {
  const { t } = useTranslation('account')
  const achievementHowId = useId()
  const { achievementId } = useParams({ from: '/shell/profile/achievements/$achievementId' })
  const earned = useProgress((state) => state.earned)
  const dayName = useDayName()
  if (!isMilestoneId(achievementId)) return null
  const day = earned[achievementId] ?? null
  const name = t(`profile.achievements.names.${achievementId}`)
  return (
    <div className="flex flex-col gap-2">
      <ScreenHeader column="always" title={name} back={<BackButton />} />
      <div className="page-column flex flex-col gap-5">
        <section className="flex flex-col items-center gap-2 text-center">
          <MilestoneMark id={achievementId} earned={day !== null} size="hero" />
          <p className="font-sans text-2xl/tight font-semibold text-balance">{name}</p>
          <p className="text-sm text-muted-foreground">
            {day
              ? t('profile.achievements.earned', { date: dayName(day) })
              : t('profile.achievements.notEarned')}
          </p>
        </section>
        <section aria-labelledby={achievementHowId} className="flex flex-col gap-1.5">
          <h2 id={achievementHowId} className="px-1 section-label">
            {t('profile.achievements.how')}
          </h2>
          <p className="card p-4 text-pretty">{t(`profile.achievements.ways.${achievementId}`)}</p>
        </section>
      </div>
    </div>
  )
}
