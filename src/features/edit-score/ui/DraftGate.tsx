import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { NotOpen } from '@/shared/ui'
import { Button } from '@/shared/ui/primitives/button'
import type { DraftLoad } from '../model/use-content-draft'

export function DraftGate({
  load,
  reopen,
  back,
}: {
  load: DraftLoad<unknown>
  reopen: () => void
  back?: ReactNode
}) {
  const { t } = useTranslation('editor')
  if (load.state === 'ready') return null
  if (load.state === 'loading') return <NotOpen kind="opening" line={t('original.opening')} />
  const retry = <Button onClick={reopen}>{t('original.retry')}</Button>
  return load.reason === 'offline' ? (
    <NotOpen kind="offline" line={t('original.offline')} quiet>
      {back ?? retry}
    </NotOpen>
  ) : (
    <NotOpen kind="failed" line={t('original.failed')}>
      {retry}
    </NotOpen>
  )
}
