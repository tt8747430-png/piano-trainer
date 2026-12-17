import { useTranslation } from 'react-i18next'
import { useOnline } from '@/shared/lib'
import { useSync } from '@/shared/lib/account'
import { Row } from '@/shared/ui'

export function SyncNowRow() {
  const { t } = useTranslation(['settings', 'account'])
  const online = useOnline()
  const { status, syncNow } = useSync()
  return (
    <Row
      tone="link"
      title={t('sync.now')}
      disabled={!online || status.state === 'syncing'}
      reason={online ? undefined : t('account:problem.offline')}
      onClick={() => void syncNow()}
    />
  )
}
