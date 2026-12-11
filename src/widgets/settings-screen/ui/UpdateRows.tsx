import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib'
import { useAppUpdate } from '@/shared/lib/app-update'
import { RowButton } from '@/shared/ui'

export function UpdateRows() {
  const { t } = useTranslation('settings')
  const { status, check, install } = useAppUpdate()
  const busy = status === 'checking' || status === 'downloading' || status === 'installing'
  const waiting = status === 'ready' || status === 'installing'
  return (
    <>
      <p role="status" className="flex min-h-13 items-center gap-2.5 px-4 py-2">
        <span
          aria-hidden
          className={cn(
            'size-2 shrink-0 rounded-pill',
            status === 'ready'
              ? 'bg-primary'
              : busy
                ? 'bg-paint-tile-yellow'
                : status === 'current'
                  ? 'bg-learned'
                  : 'bg-muted-foreground',
          )}
        />
        {t(`about.update.${status}`)}
      </p>
      <RowButton
        tone="link"
        title={t(waiting ? 'about.update.install' : 'about.update.check')}
        disabled={busy}
        onClick={waiting ? install : check}
      />
    </>
  )
}
