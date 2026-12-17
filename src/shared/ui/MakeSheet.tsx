import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn, useMediaQuery, LAPTOP } from '@/shared/lib'
import { Button } from './primitives/button'
import { Dialog, DialogClose, DialogContent, DialogTitle } from './primitives/dialog'
import { Sheet, SheetContent, SHEET_DISMISS, SHEET_HEAD } from './Sheet'
import { useClearsToast } from './use-clears-toast'

export function MakeSheet({
  open,
  onOpenChange,
  title,
  dismiss = 'cancel',
  footer,
  initialFocus,
  children,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  dismiss?: 'cancel' | 'close' | 'done'
  footer?: ReactNode
  initialFocus?: () => HTMLElement | true
  children: ReactNode
}) {
  const { t } = useTranslation('common')
  const laptop = useMediaQuery(LAPTOP)
  useClearsToast(open)
  if (!laptop)
    return (
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent
          title={title}
          dismiss={dismiss}
          footer={footer}
          {...(initialFocus ? { initialFocus } : {})}
        >
          {children}
        </SheetContent>
      </Sheet>
    )
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        {...(initialFocus ? { initialFocus } : {})}
        className="flex max-h-[86dvh] w-110 max-w-none flex-col gap-0 rounded-sheet bg-background p-0 text-base sm:max-w-none"
      >
        <div className={cn(SHEET_HEAD, 'items-center px-5 pt-4 pb-2')}>
          <DialogTitle className="col-start-2 text-center font-sans text-lg/5 font-semibold text-balance">
            {title}
          </DialogTitle>
          <DialogClose render={<Button variant="ghost" className={SHEET_DISMISS} />}>
            {dismiss === 'close'
              ? t('close')
              : dismiss === 'done'
                ? t('done')
                : t('confirm.cancel')}
          </DialogClose>
        </div>
        <div className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto px-5 pt-1 pb-5 *:shrink-0">
          {children}
        </div>
        {footer ? <div className="border-t border-hairline px-5 pt-4 pb-5">{footer}</div> : null}
      </DialogContent>
    </Dialog>
  )
}
