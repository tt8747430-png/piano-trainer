import { useTranslation } from 'react-i18next'
import { useAppUpdate } from '@/shared/lib/app-update'
import { RowButton, StatusMark } from '@/shared/ui'

export function UpdateRows() {
  const { t } = useTranslation('settings')
  const { status, check, install } = useAppUpdate()
  const busy = status === 'checking' || status === 'downloading' || status === 'installing'
  const waiting = status === 'ready' || status === 'installing'
  return (
    <>
      <p role="status" className="flex min-h-13 items-center gap-2 px-4 py-2">
        <StatusMark
          busy={busy}
          tone={
            status === 'ready'
              ? 'bg-primary'
              : status === 'current'
                ? 'bg-learned'
                : 'bg-muted-foreground'
          }
        />
        {t(`about.update.${status}`)}
      </p>
      <RowButton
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
