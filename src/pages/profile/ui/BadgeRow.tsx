import { ProgressBar, Row } from '@piano/ui'
import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import type { Badge } from '@/entities/progress'
import { useBadgeStanding } from '../model/use-badge-standing'
import { BadgeMark } from './marks'

export function BadgeRow({ badge }: { badge: Badge }) {
  const { t } = useTranslation('account')
  const standing = useBadgeStanding()
  return (
    <Row
      as="link"
      mark={<BadgeMark id={badge.id} tier={badge.tier} />}
      title={t(`profile.badges.names.${badge.id}`)}
      detail={standing(badge)}
      render={<Link to="/profile/badges/$badgeId" params={{ badgeId: badge.id }} />}
    >
      {badge.next !== null && badge.have > 0 ? (
        <span className="mt-1 flex">
          <ProgressBar done={badge.have} total={badge.next} />
        </span>
      ) : null}
    </Row>
  )
}
