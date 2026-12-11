import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/ui/primitives/button'
import { Spinner } from '@/shared/ui/primitives/spinner'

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
      className="pointer-events-auto flex min-h-13 items-center gap-2 rounded-card bg-foreground py-1.5 ps-4 pe-1.5 text-subhead text-background shadow-(--elevation-3)"
    >
      <p className="flex flex-1 items-center gap-2 font-semibold">
        {installing ? <Spinner className="size-5" /> : null}
        {t(installing ? 'update.restarting' : 'update.available')}
      </p>
      {installing ? null : (
        <>
          <Button
            variant="ghost"
            className="px-3 text-subhead font-normal text-background hover:bg-background/10 hover:text-background"
            onClick={onLater}
          >
            {t('update.later')}
          </Button>
          <Button className="px-4 text-subhead" onClick={onUpdate}>
            {t('update.update')}
          </Button>
        </>
      )}
    </div>
  )
}
