import { useTranslation } from 'react-i18next'
import { useAppUpdate } from '@/shared/lib/app-update'
import { Row, StatusDot } from '@piano/ui'

export function UpdateRows() {
  const { t } = useTranslation('settings')
  const { status, check, install } = useAppUpdate()
  const busy = status === 'checking' || status === 'downloading' || status === 'installing'
  const waiting = status === 'ready' || status === 'installing'
  return (
    <>
      <p role="status" className="flex min-h-13 items-center gap-2 px-4 py-2">
        <StatusDot
          state={
            busy
              ? 'busy'
              : status === 'ready'
                ? 'attention'
                : status === 'current'
                  ? 'good'
                  : 'idle'
          }
        />
        {t(`about.update.${status}`)}
      </p>
      <Row
        tone="link"
        title={t(
          waiting
            ? 'about.update.install'
            : status === 'checking'
              ? 'about.update.checking'
              : 'about.update.check',
        )}
        disabled={busy}
        onClick={waiting ? install : check}
      />
    </>
  )
}
