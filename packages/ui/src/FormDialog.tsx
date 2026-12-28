import type { ComponentProps, ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from './primitives/button'
import { Dialog, DialogClose, DialogContent, DialogTitle } from './primitives/dialog'
import { useClearsToast } from './use-clears-toast'

export function FormDialog({
  open,
  onOpenChange,
  title,
  width,
  saveLabel,
  onSave,
  finalFocus,
  children,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  width: number
  saveLabel: string
  onSave: () => void
  finalFocus?: ComponentProps<typeof DialogContent>['finalFocus']
  children: ReactNode
}) {
  const { t } = useTranslation('common')
  useClearsToast(open)
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        {...(finalFocus !== undefined && { finalFocus })}
        style={{ width }}
        className="flex max-h-[86dvh] max-w-[calc(100%-3rem)] flex-col gap-3 overflow-y-auto rounded-window bg-background p-5 text-base sm:max-w-[calc(100%-3rem)]"
      >
        <DialogTitle className="font-sans text-lg/5 font-semibold">{title}</DialogTitle>
        <form
          className="flex flex-col gap-3"
          onSubmit={(event) => {
            event.preventDefault()
            onSave()
          }}
        >
          {children}
          <div className="mt-1 flex justify-end gap-2">
            <DialogClose
              render={
                <Button
                  variant="ghost"
                  className="h-11 rounded-control px-4.5 text-subhead font-semibold"
                />
              }
            >
              {t('confirm.cancel')}
            </DialogClose>
            <Button
              type="submit"
              className="h-11 rounded-control px-4.5 text-subhead font-semibold"
            >
              {saveLabel}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
