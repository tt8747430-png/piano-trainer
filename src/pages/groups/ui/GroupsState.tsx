import { Link } from '@tanstack/react-router'
import { Users } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { GroupsData } from '@/features/share'
import type { NetFailure } from '@/shared/api/network'
import { LoadFailed } from '@/widgets/collection'
import { StatusMessage, Button } from '@piano/ui'

export function ToYourGroups() {
  const { t } = useTranslation('songs')
  return (
    <Button tone="outline" render={<Link to="/songs/groups" />} size="large">
      {t('groups.yourGroups')}
    </Button>
  )
}

export function GroupsFailed({ reason, onRetry }: { reason: NetFailure; onRetry: () => void }) {
  const { t } = useTranslation('songs')
  return (
    <LoadFailed
      reason={reason}
      words={{
        title: t('groups.failedTitle'),
        line: t('groups.failedLine'),
        offlineLine: t('groups.offlineLine'),
      }}
      onRetry={onRetry}
    />
  )
}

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
  if (data.kind === 'failed') return <GroupsFailed reason={data.reason} onRetry={onRetry} />
  const guest = data.kind === 'guest'
  return guest ? (
    <StatusMessage
      icon={Users}
      title={t('groups.guestTitle')}
      description={t('groups.guestLine')}
      action={
        <Button render={<Link to="/account/sign-in" />} size="large">
          {t('groups.signIn')}
        </Button>
      }
    />
  ) : (
    <StatusMessage
      icon={Users}
      title={t('groups.empty')}
      description={t('groups.emptyLine')}
      action={actions}
    />
  )
}
