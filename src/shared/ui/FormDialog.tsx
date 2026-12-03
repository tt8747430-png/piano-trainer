import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from './primitives/button'
import { Dialog, DialogClose, DialogContent, DialogTitle } from './primitives/dialog'
import { useClearsToast } from './use-clears-toast'

/**
 * A form a laptop centres over the screen it changes (the kit's DIALOGBOX and DLGFOOT; Flat's Edit
 * Score Credits dialog, FLAT_SETTINGS_TOOLS_FLOWS §1.3): the page's paper, 22 round, 20 in, its title
 * at the start in 17 semibold, the fields 12 under it, Cancel and the honey Save at its foot's end;
 * the scrim, Esc and Cancel leave it unsaved. `width` is the board's (640 for Credits).
 */
export function FormDialog({
  open,
  onOpenChange,
  title,
  width,
  saveLabel,
  onSave,
  children,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  width: number
  saveLabel: string
  onSave: () => void
  children: ReactNode
}) {
  const { t } = useTranslation('common')
  useClearsToast(open)
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        style={{ width }}
        className="flex max-h-[86dvh] max-w-[calc(100%-3rem)] flex-col gap-3 overflow-y-auto rounded-sheet bg-background p-5 text-base sm:max-w-[calc(100%-3rem)]"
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
                  className="h-11 rounded-pill px-4.5 text-[15px] font-semibold"
                />
              }
            >
              {t('confirm.cancel')}
            </DialogClose>
            <Button type="submit" className="h-11 rounded-pill px-4.5 text-[15px] font-semibold">
              {saveLabel}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
