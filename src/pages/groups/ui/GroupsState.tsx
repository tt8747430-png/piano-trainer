import { Link } from '@tanstack/react-router'
import { CloudOff, TriangleAlert, Users } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { GroupsData } from '@/features/share-folder'
import { ButtonLink, Said } from '@/shared/ui'
import { Button } from '@/shared/ui/primitives/button'

export function GroupsState({
  data,
  onRetry,
  actions,
}: {
  data: Exclude<GroupsData, { kind: 'loading' }>
  onRetry: () => void
  actions?: ReactNode
}) {
  const { t } = useTranslation('songs')
  if (data.kind === 'failed')
    return (
      <Said
        icon={data.reason === 'offline' ? CloudOff : TriangleAlert}
        title={t(data.reason === 'offline' ? 'groups.offlineTitle' : 'groups.failedTitle')}
        description={t(data.reason === 'offline' ? 'groups.offlineLine' : 'groups.failedLine')}
        primary
        action={<Button onClick={onRetry}>{t('groups.retry')}</Button>}
      />
    )
  const guest = data.kind === 'guest'
  return guest ? (
    <Said
      icon={Users}
      title={t('groups.guestTitle')}
      description={t('groups.guestLine')}
      primary
      action={<ButtonLink render={<Link to="/account/sign-in" />}>{t('groups.signIn')}</ButtonLink>}
    />
  ) : (
    <Said
      icon={Users}
      title={t('groups.empty')}
      description={t('groups.emptyLine')}
      pair
      action={actions}
    />
  )
}
