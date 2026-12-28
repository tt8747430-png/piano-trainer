import { useUp, useReportError } from '@piano/ui/lib'
import { Button, StatusMessage } from '@piano/ui'
import { useLocation, type ErrorComponentProps } from '@tanstack/react-router'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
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
    <StatusMessage
      look="screen"
      kind={online ? 'failed' : 'offline'}
      action={
        <>
          <Button size="large" tone="outline" onClick={back}>
            {t('back')}
          </Button>
          <Button size="large" onClick={reload}>
            {online ? t('errors.reload') : t('errors.retry')}
          </Button>
        </>
      }
    />
  )
}
