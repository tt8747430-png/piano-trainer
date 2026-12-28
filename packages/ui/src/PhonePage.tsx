import { useWayBack } from './use-way-back'
import { useRef, type ComponentProps, type ReactNode } from 'react'
import { Button } from './Button'
import { Dialog, DialogContent, DialogTitle } from './primitives/dialog'
import { useClearsToast } from './use-clears-toast'

export function PhonePage({
  open,
  title,
  onBack,
  initialFocus,
  finalFocus,
  children,
}: {
  open: boolean
  title: string
  onBack(): void
  initialFocus?: () => HTMLElement | true
  finalFocus?: ComponentProps<typeof DialogContent>['finalFocus']
  children: ReactNode
}) {
  const popup = useRef<HTMLDivElement>(null)
  const wayBack = useWayBack({ onClick: onBack })
  const fieldOrPage = () => {
    const field = initialFocus?.() ?? true
    return field === true ? (popup.current ?? true) : field
  }
  useClearsToast(open)
  return (
    <Dialog open={open} onOpenChange={(next) => (next ? undefined : onBack())}>
      <DialogContent
        ref={popup}
        showCloseButton={false}
        initialFocus={fieldOrPage}
        {...(finalFocus === undefined ? {} : { finalFocus })}
        fillsScreen
      >
        <header className="grid h-15 shrink-0 grid-cols-[minmax(2.75rem,1fr)_auto_minmax(2.75rem,1fr)] items-center px-4 py-2">
          <div className="justify-self-start">
            <Button {...wayBack} />
          </div>
          <DialogTitle className="truncate text-lg/tight">{title}</DialogTitle>
          <span />
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-2 pb-[calc(env(safe-area-inset-bottom)+3rem)]">
          <div className="mx-auto flex w-full max-w-140 flex-col gap-4">{children}</div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
