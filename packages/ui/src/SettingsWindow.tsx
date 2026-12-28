import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { LAPTOP, useMediaQuery } from './lib/use-media-query'
import { useHeldWhile } from './lib/use-held-while'
import { BackButton } from './BackButton'
import { Dialog, DialogContent } from './primitives/dialog'
import { Sheet, SheetContent } from './Sheet'
import { WindowHeader } from './WindowHeader'
import { useClearsToast } from './use-clears-toast'

export function SettingsWindow({
  open,
  onOpenChange,
  title,
  onBack,
  backTo,
  children,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  onBack?: (() => void) | undefined
  backTo?: string | undefined
  children: ReactNode
}) {
  const { t } = useTranslation('common')
  const laptop = useHeldWhile(open, useMediaQuery(LAPTOP))
  useClearsToast(open)
  const back = onBack ? (
    <BackButton label={backTo ?? t('nav.settings')} onClick={onBack} />
  ) : undefined
  if (!laptop)
    return (
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent tall title={title} back={back}>
          {children}
        </SheetContent>
      </Sheet>
    )
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="flex h-(--window-height) w-180 max-w-[calc(100vw-2rem)] flex-col gap-0 overflow-hidden rounded-window bg-card p-0 text-base text-foreground window-shadow sm:max-w-[calc(100vw-2rem)]"
      >
        <WindowHeader title={title} back={back} closeLabel={t('close')} />
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain px-8 pt-5 pb-8">
          {children}
        </div>
      </DialogContent>
    </Dialog>
  )
}
