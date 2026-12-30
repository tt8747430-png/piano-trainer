import { ScreenHeader, Group } from '@piano/ui'
import { useParams } from '@tanstack/react-router'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { badgesOf, TIERS, useProgress, type BadgeId } from '@/entities/progress'
import { useProfileFigures } from '@/features/progress'
import { cn, unbroken } from '@piano/ui/lib'
import { useDayName } from '../model/format'
import { useBadgeStanding } from '../model/use-badge-standing'
import { BadgeRow } from './BadgesPreview'
import { BadgeMark } from './marks'
import { WayToEarn } from './WayToEarn'

export function BadgesPage() {
  const { t } = useTranslation('account')
  const figures = useProfileFigures()
  const badges = useMemo(() => badgesOf(figures), [figures])
  return (
    <div className="flex flex-col gap-2">
      <ScreenHeader column="at-every-size" title={t('profile.badges.title')} back />
      <div className="page-column flex flex-col gap-7">
        <Group>
          {badges.map((badge) => (
            <BadgeRow key={badge.id} badge={badge} />
          ))}
        </Group>
      </div>
    </div>
  )
}

export function BadgePage() {
  const { t } = useTranslation('account')
  const { badgeId } = useParams({ from: '/shell/profile/badges/$badgeId' })
  const figures = useProfileFigures()
  const earned = useProgress((state) => state.earned)
  const dayName = useDayName()
  const standing = useBadgeStanding()
  const badge = useMemo(
    () => badgesOf(figures).find((each) => each.id === badgeId),
    [figures, badgeId],
  )
  if (!badge) return null
  const id: BadgeId = badge.id
  const name = t(`profile.badges.names.${id}`)
  return (
    <div className="flex flex-col gap-2">
      <ScreenHeader column="at-every-size" title={name} back />
      <div className="page-column flex flex-col gap-5">
        <section className="flex flex-col items-center gap-2 text-center">
          <BadgeMark id={id} tier={badge.tier} size="hero" />
          <p className="text-sm text-muted-foreground">
            {badge.tier
              ? `${t(`profile.badges.tiers.${badge.tier}`)} · ${t('profile.badges.tierOf', { tier: badge.earned })}`
              : `${t('profile.badges.notStarted')} · ${standing(badge)}`}
          </p>
        </section>
        <WayToEarn of={id} earned={badge.earned === TIERS.length}>
          {t(`profile.badges.ways.${id}`)}
        </WayToEarn>
        <Group
          list
          level="section"
          title={t('profile.badges.tiersTitle')}
          action={
            <span className="text-sm text-muted-foreground tabular-nums">
              {t('profile.badges.you', { have: badge.have })}
            </span>
          }
        >
          {TIERS.map((tier, i) => {
            const goal = badge.tiers[i] ?? 0
            const reached = earned[`${id}:${i + 1}`]
            const isNext = i === badge.earned
            return (
              <li key={tier} className="flex min-h-15 items-center gap-3 px-4 py-2">
                <BadgeMark id={id} tier={tier} size="tier" locked={i > badge.earned} />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span
                    className={cn('font-semibold', i > badge.earned && 'text-muted-foreground')}
                  >
                    {t(`profile.badges.tiers.${tier}`)}
                  </span>
                  <span className="text-sm text-pretty text-muted-foreground">
                    {t(`profile.badges.goals.${id}`, { count: goal })}
                  </span>
                </span>
                <span
                  className={cn(
                    'max-w-30 shrink-0 text-right text-sm font-semibold text-balance tabular-nums sm:max-w-none',
                    i < badge.earned ? 'text-tint-green-text' : 'text-muted-foreground',
                  )}
                >
                  {i < badge.earned
                    ? reached
                      ? t('profile.badges.reached', { date: unbroken(dayName(reached)) })
                      : t(`profile.badges.tiers.${tier}`)
                    : isNext
                      ? t('profile.badges.toGo', { count: goal - badge.have })
                      : t('profile.badges.lockedTier')}
                </span>
              </li>
            )
          })}
        </Group>
      </div>
    </div>
  )
}
