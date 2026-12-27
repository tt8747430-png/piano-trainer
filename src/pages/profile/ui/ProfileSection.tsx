import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useFold } from '@/features/preferences'
import { Group, HeadingAction } from '@/shared/ui'

export function ProfileSection({
  fold: foldId,
  title,
  to,
  aside,
  info,
  children,
}: {
  fold: 'week' | 'history' | 'badges' | 'achievements' | 'workOn'
  title: string
  to?: '/profile/badges' | '/profile/achievements' | '/profile/history'
  aside?: ReactNode
  info?: ReactNode
  children: ReactNode
}) {
  const { t } = useTranslation('account')
  const fold = useFold(`profile.${foldId}`)
  return (
    <Group
      level="section"
      surface="bare"
      title={title}
      fold={fold}
      info={info}
      action={
        to ? <HeadingAction label={t('profile.badges.seeAll')} render={<Link to={to} />} /> : aside
      }
    >
      {children}
    </Group>
  )
}
