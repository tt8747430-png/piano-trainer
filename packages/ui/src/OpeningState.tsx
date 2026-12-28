import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { NotOpen } from './NotOpen'
import { Button } from './primitives/button'

export type Opening = 'loading' | 'offline' | 'failed' | 'ready'

export function OpeningState({
  state,
  onRetry,
  back,
}: {
  state: Opening
  onRetry: () => void
  back?: ReactNode
}) {
  const { t } = useTranslation('editor')
  if (state === 'ready') return null
  if (state === 'loading') return <NotOpen kind="opening" line={t('original.opening')} />
  const retry = <Button onClick={onRetry}>{t('original.retry')}</Button>
  return state === 'offline' ? (
    <NotOpen kind="offline" line={t('original.offline')} quiet>
      {back ?? retry}
    </NotOpen>
  ) : (
    <NotOpen kind="failed" line={t('original.failed')}>
      {retry}
    </NotOpen>
  )
}
