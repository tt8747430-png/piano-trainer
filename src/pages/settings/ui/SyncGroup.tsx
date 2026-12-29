import { formatLocale, useLocale } from '@piano/ui/lib'
import { useTranslation } from 'react-i18next'
import { useNow, useOnline } from '@/shared/lib'
import { useSync } from '@/shared/lib/account'
import { syncLine } from '@/shared/lib/sync'
import { Group, Row, StatusDot } from '@piano/ui'
import { SyncNowRow } from './SyncNowRow'

const DOT = {
  idle: 'good',
  syncing: 'busy',
  failed: 'failed',
  offline: 'idle',
} as const

export function SyncGroup() {
  const { t } = useTranslation('settings')
  const locale = useLocale()
  const online = useOnline()
  const now = useNow()
  const { status } = useSync()
  const state = online ? status.state : 'offline'
  const last = syncLine({ ...status, state: 'idle', waiting: 0 }, now)
  const when =
    last.kind === 'synced'
      ? t('sync.last', {
          when: new Intl.RelativeTimeFormat(formatLocale(locale), {
            numeric: 'auto',
            style: 'short',
          }).format(last.ago.value, last.ago.unit),
        })
      : null
  return (
    <Group title={t('sync.label')} info={t('sync.what')}>
      <div role="status">
        <Row
          as="static"
          lead={<StatusDot state={DOT[state]} />}
          title={t(`sync.state.${state}`)}
          detail={when !== null && state === 'idle' ? when : undefined}
        />
      </div>
      <Row
        as="static"
        title={t('sync.pending')}
        control={<span className="text-muted-foreground tabular-nums">{status.waiting}</span>}
      />
      <SyncNowRow />
    </Group>
  )
}
