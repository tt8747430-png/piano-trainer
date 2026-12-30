import { Group, Row } from '@piano/ui'
import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { BadgeId, MilestoneId } from '@/entities/progress'

type Place = 'learn' | 'songs' | 'practice' | 'scales' | 'keyboards'

const PLACE: Readonly<Record<BadgeId | MilestoneId, Place>> = {
  streak: 'practice',
  repertoire: 'songs',
  lessons: 'learn',
  scales: 'scales',
  devotion: 'practice',
  library: 'songs',
  'first-lesson': 'learn',
  'first-recording': 'songs',
  'first-published': 'songs',
  'first-midi': 'keyboards',
  'perfect-take': 'songs',
}

export function WayToEarn({
  of,
  earned,
  children,
}: {
  of: BadgeId | MilestoneId
  earned: boolean
  children: ReactNode
}) {
  const { t } = useTranslation(['account', 'common', 'practice', 'settings'])
  const rows = {
    learn: <Row as="link" title={t('common:nav.learn')} render={<Link to="/" />} />,
    songs: <Row as="link" title={t('common:nav.songs')} render={<Link to="/songs" />} />,
    practice: <Row as="link" title={t('common:nav.practice')} render={<Link to="/practice" />} />,
    scales: (
      <Row as="link" title={t('practice:pages.scales')} render={<Link to="/practice/scales" />} />
    ),
    keyboards: (
      <Row
        as="link"
        title={t('settings:pages.keyboards')}
        render={<Link to="/settings/connect-piano" />}
      />
    ),
  } as const
  return (
    <Group level="section" title={t('account:profile.achievements.how')}>
      <p className="px-4 py-3 text-pretty">{children}</p>
      {earned ? null : rows[PLACE[of]]}
    </Group>
  )
}
