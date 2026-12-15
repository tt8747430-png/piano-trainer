import { useTranslation } from 'react-i18next'
import { TIERS, type Badge } from '@/entities/progress'

export function useBadgeStanding(): (badge: Badge) => string {
  const { t } = useTranslation('account')
  return ({ id, tier, earned, have, next }) => {
    const named = tier ? t(`profile.badges.tiers.${tier}`) : null
    if (next === null) return t('profile.badges.all', { tier: named ?? '' })
    const nextTier = TIERS[earned] ?? 'platinum'
    const toNext = t(`profile.badges.toNext.${id}`, {
      count: next - have,
      tier: t(`profile.badges.tiers.${nextTier}`),
    })
    return named ? t('profile.badges.tier', { tier: named, next: toNext }) : toNext
  }
}
