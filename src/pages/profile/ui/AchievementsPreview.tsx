import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import type { MilestoneId } from '@/entities/progress'
import { Row } from '@/shared/ui'
import { ProfileList } from './ProfileList'
import { ProfileSection } from './ProfileSection'
import { useDayName } from '../model/format'
import { useMilestones } from '../model/use-milestones'
import { MilestoneMark } from './marks'

export function MilestoneRow({ id, day }: { id: MilestoneId; day: string | null }) {
  const { t } = useTranslation('account')
  const dayName = useDayName()
  return (
    <Row
      as="link"
      mark={<MilestoneMark earned={day !== null} />}
      title={
        day ? (
          t(`profile.achievements.names.${id}`)
        ) : (
          <span className="text-muted-foreground">{t(`profile.achievements.names.${id}`)}</span>
        )
      }
      detail={
        day
          ? t('profile.achievements.earned', { date: dayName(day) })
          : t('profile.achievements.notEarned')
      }
      render={<Link to="/profile/achievements/$achievementId" params={{ achievementId: id }} />}
    />
  )
}

export function AchievementsPreview() {
  const { t } = useTranslation('account')
  const milestones = useMilestones()
  const shown = [
    ...milestones
      .filter((milestone) => milestone.day !== null)
      .toSorted((a, b) => (b.day ?? '').localeCompare(a.day ?? '')),
    ...milestones.filter((milestone) => milestone.day === null),
  ].slice(0, 3)
  return (
    <ProfileSection
      fold="achievements"
      title={t('profile.achievements.title')}
      to="/profile/achievements"
    >
      <ProfileList>
        {shown.map((milestone) => (
          <MilestoneRow key={milestone.id} {...milestone} />
        ))}
      </ProfileList>
    </ProfileSection>
  )
}
