import type { ComponentProps, ReactNode } from 'react'
import { BackButton } from './BackButton'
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
  initialFocus?: ComponentProps<typeof DialogContent>['initialFocus']
  finalFocus?: ComponentProps<typeof DialogContent>['finalFocus']
  children: ReactNode
}) {
  useClearsToast(open)
  return (
    <Dialog open={open} onOpenChange={(next) => (next ? undefined : onBack())}>
      <DialogContent
        showCloseButton={false}
        {...(initialFocus === undefined ? {} : { initialFocus })}
        {...(finalFocus === undefined ? {} : { finalFocus })}
        className="inset-0 top-0 left-0 flex h-dvh w-full max-w-none translate-x-0 translate-y-0 flex-col gap-0 rounded-none p-0 pt-[env(safe-area-inset-top)] text-base shadow-none sm:max-w-none"
      >
        <header className="grid h-15 shrink-0 grid-cols-[minmax(2.75rem,1fr)_auto_minmax(2.75rem,1fr)] items-center px-4 py-2">
          <div className="justify-self-start">
            <BackButton onClick={onBack} />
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
