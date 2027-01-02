import { Row, Group } from '@piano/ui'
import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { badgesOf, useProgress, type MilestoneId } from '@/entities/progress'
import { useProfileFigures } from '@/features/progress'
import { BadgeRow } from './BadgeRow'
import { ProfileSection } from './ProfileSection'
import { useDayName } from '../model/format'
import { shownAwards } from '../model/shown-awards'
import { useMilestones } from '../model/use-milestones'
import { MilestoneMark } from './marks'

export function MilestoneRow({ id, day }: { id: MilestoneId; day: string | null }) {
  const { t } = useTranslation('account')
  const dayName = useDayName()
  return (
    <Row
      as="link"
      mark={<MilestoneMark id={id} earned={day !== null} />}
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
  const figures = useProfileFigures()
  const earned = useProgress((state) => state.earned)
  const milestones = useMilestones()
  return (
    <ProfileSection
      fold="achievements"
      title={t('profile.achievements.title')}
      to="/profile/achievements"
    >
      <Group>
        {shownAwards(badgesOf(figures, earned), milestones, earned).map((award) =>
          award.kind === 'badge' ? (
            <BadgeRow key={award.badge.id} badge={award.badge} />
          ) : (
            <MilestoneRow key={award.id} id={award.id} day={award.day} />
          ),
        )}
      </Group>
    </ProfileSection>
  )
}
