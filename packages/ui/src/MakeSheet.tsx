import { X } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from './lib/cn'
import { LAPTOP, useMediaQuery } from './lib/use-media-query'
import { useHeldWhile } from './lib/use-held-while'
import { Button } from './primitives/button'
import { Dialog, DialogClose, DialogContent, DialogTitle } from './primitives/dialog'
import { Sheet, SheetContent } from './Sheet'
import { useClearsToast } from './use-clears-toast'

export function MakeSheet({
  open,
  onOpenChange,
  title,
  dismiss = 'cancel',
  footer,
  initialFocus,
  back,
  wide = false,
  children,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  dismiss?: 'cancel' | 'close' | 'done'
  footer?: ReactNode
  initialFocus?: () => HTMLElement | true
  back?: ReactNode
  wide?: boolean
  children: ReactNode
}) {
  const { t } = useTranslation('common')
  const laptop = useHeldWhile(open, useMediaQuery(LAPTOP))
  useClearsToast(open)
  if (!laptop)
    return (
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent
          title={title}
          dismiss={dismiss}
          footer={footer}
          back={back}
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
        className={cn(
          'flex max-h-[86dvh] max-w-[calc(100vw-2rem)] flex-col gap-0 rounded-window bg-background p-0 text-base sm:max-w-[calc(100vw-2rem)]',
          wide ? 'w-220' : 'w-110',
        )}
      >
        <div className="flex items-center gap-2 py-4 pr-4 pl-6">
          {back}
          <DialogTitle className="min-w-0 flex-1 font-sans text-xl/6 font-semibold text-balance">
            {title}
          </DialogTitle>
          <DialogClose
            render={
              <Button variant="ghost" size="icon" aria-label={t('close')} title={t('close')} />
            }
          >
            <X aria-hidden />
          </DialogClose>
        </div>
        <div className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto px-6 pt-1 pb-6 *:shrink-0">
          {children}
        </div>
        {footer || dismiss === 'done' ? (
          <div className="flex items-center justify-end gap-2 border-t border-hairline px-6 py-4 [&_[data-slot=button]]:w-auto">
            {dismiss === 'close' ? null : (
              <DialogClose
                render={<Button variant={dismiss === 'done' ? 'default' : 'ghost'} size="lg" />}
              >
                {t(dismiss === 'done' ? 'done' : 'confirm.cancel')}
              </DialogClose>
            )}
            {footer}
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}
