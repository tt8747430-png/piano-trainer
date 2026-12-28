import { useTranslation } from 'react-i18next'
import { Button, Spinner } from '@piano/ui'

export function UpdateBanner({
  installing,
  onUpdate,
  onLater,
}: {
  installing: boolean
  onUpdate: () => void
  onLater: () => void
}) {
  const { t } = useTranslation('common')
  return (
    <div
      role="status"
      className="pointer-events-auto flex min-h-13 items-center gap-2 rounded-card bg-foreground py-1.5 ps-4 pe-1.5 text-sm text-background shadow-(--shadow-layer)"
    >
      <p className="flex flex-1 items-center gap-2 font-semibold">
        {installing ? <Spinner className="size-5" /> : null}
        {t(installing ? 'update.restarting' : 'update.available')}
      </p>
      {installing ? null : (
        <>
          <Button
            tone="ghost"
            size="compact"
            className="text-sm font-normal text-background reacts hover:text-background"
            onClick={onLater}
          >
            {t('update.later')}
          </Button>
          <Button size="compact" className="text-sm" onClick={onUpdate}>
            {t('update.update')}
          </Button>
        </>
      )}
    </div>
  )
}
