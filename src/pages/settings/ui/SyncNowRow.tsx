import { useTranslation } from 'react-i18next'
import { useOnline } from '@/shared/lib'
import { useSync } from '@/shared/lib/account'
import { Row } from '@piano/ui'

export function SyncNowRow() {
  const { t } = useTranslation(['settings', 'account'])
  const online = useOnline()
  const { status, syncNow } = useSync()
  return (
    <Row
      tone="link"
      setting="sync.now"
      title={t('sync.now')}
      disabled={status.state === 'syncing'}
      reason={online ? undefined : t('account:problem.offline')}
      onClick={() => void syncNow()}
    />
  )
}
