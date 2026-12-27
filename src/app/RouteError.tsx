import { useLocation, type ErrorComponentProps } from '@tanstack/react-router'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useUp } from '@/shared/lib'
import { useReportError } from '@/shared/lib/error-reports'
import { RouteState } from '@/shared/ui'
import { Button } from '@piano/ui/primitives/button'
import { reloadNewest } from './update-prompt/reload-newest'

const openNewest = () => void reloadNewest(navigator.serviceWorker, () => window.location.reload())

interface RouteErrorProps extends Partial<ErrorComponentProps> {
  reload?: () => void
}

export function RouteError({ error, reload = openNewest }: RouteErrorProps) {
  const { t } = useTranslation('common')
  const report = useReportError()
  const path = useLocation({ select: (location) => location.pathname })
  useEffect(() => {
    if (error) report(error, path)
  }, [error, path, report])
  const back = useUp()
  const online = navigator.onLine
  return (
    <RouteState
      alert
      mark={online ? 'failed' : 'offline'}
      title={online ? t('errors.title') : t('errors.offlineTitle')}
      line={online ? t('errors.failed') : t('errors.offline')}
    >
      <Button variant="soft" onClick={back}>
        {t('back')}
      </Button>
      <Button onClick={reload}>{online ? t('errors.reload') : t('errors.retry')}</Button>
    </RouteState>
  )
}
