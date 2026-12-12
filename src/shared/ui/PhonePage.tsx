import { ChevronLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Dialog, DialogContent, DialogTitle } from './primitives/dialog'
import { useClearsToast } from './use-clears-toast'

export function PhonePage({
  open,
  title,
  onBack,
  children,
}: {
  open: boolean
  title: string
  onBack(): void
  children: ReactNode
}) {
  const { t } = useTranslation('common')
  useClearsToast(open)
  return (
    <Dialog open={open} onOpenChange={(next) => (next ? undefined : onBack())}>
      <DialogContent
        showCloseButton={false}
        className="inset-0 top-0 left-0 flex h-dvh w-full max-w-none translate-x-0 translate-y-0 flex-col gap-0 rounded-none bg-background p-0 pt-[env(safe-area-inset-top)] text-base text-foreground shadow-none sm:max-w-none"
      >
        <header className="grid h-15 shrink-0 grid-cols-[minmax(2.75rem,1fr)_auto_minmax(2.75rem,1fr)] items-center px-4 py-2">
          <div className="justify-self-start">
            <button
              type="button"
              aria-label={t('back')}
              title={t('back')}
              onClick={onBack}
              className="grid size-11 cursor-pointer place-items-center rounded-pill text-foreground transition-colors duration-quick hover:duration-0 ease-out hover:bg-muted"
            >
              <ChevronLeft aria-hidden className="size-6" strokeWidth={2} />
            </button>
          </div>
          <DialogTitle className="truncate font-sans text-lg/5 font-semibold">{title}</DialogTitle>
          <span />
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-2 pb-[calc(env(safe-area-inset-bottom)+3rem)]">
          <div className="mx-auto flex w-full max-w-140 flex-col gap-4">{children}</div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export function PageSection({
  title,
  setting,
  children,
}: {
  title: string
  setting?: string
  children: ReactNode
}) {
  return (
    <section aria-label={title} data-setting={setting} className="flex flex-col gap-2">
      <h3 className="font-sans text-base leading-5 font-semibold">{title}</h3>
      {children}
    </section>
  )
}
