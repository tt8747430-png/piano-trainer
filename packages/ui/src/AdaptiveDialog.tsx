import { X } from 'lucide-react'
import {
  useId,
  useRef,
  type ComponentProps,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from './lib/cn'
import { LAPTOP, useMediaQuery } from './lib/use-media-query'
import { useHeldWhile } from './lib/use-held-while'
import { BackButton } from './BackButton'
import { PhonePage } from './PhonePage'
import { Button } from './primitives/button'
import { Dialog, DialogClose, DialogContent, DialogTitle } from './primitives/dialog'
import { Spinner } from './primitives/spinner'
import { Problem } from './Problem'
import { Sheet, SheetContent } from './Sheet'
import { useClearsToast } from './use-clears-toast'

const SIZES = {
  small: 'max-h-[86dvh] w-110',
  medium: 'max-h-[86dvh] w-160',
  large: 'max-h-[86dvh] w-220',
  tall: 'h-(--window-height) w-180',
} as const

export interface DialogSubmit {
  readonly label: string
  readonly onSubmit: () => void
  readonly icon?: ReactNode
  readonly disabled?: boolean
  readonly busy?: boolean
  readonly error?: string | null | undefined
}

type AdaptiveDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  size?: keyof typeof SIZES
  back?: { readonly label: string; readonly onClick: () => void } | undefined
  dismiss?: 'cancel' | 'close' | 'done'
  submit?: DialogSubmit | undefined
  finalFocus?: ComponentProps<typeof DialogContent>['finalFocus']
  children: ReactNode
} & (
  | {
      phone?: 'sheet'
      nav?: { readonly label: string; readonly content: ReactNode }
      initialFocus?: () => HTMLElement | true
    }
  | { phone: 'page'; nav?: undefined; initialFocus?: undefined }
)

function useSubmitForm(submit: DialogSubmit | undefined) {
  const id = useId()
  const able = submit !== undefined && submit.disabled !== true && submit.busy !== true
  const form = {
    id,
    className: 'flex flex-col gap-4',
    onSubmit: (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault()
      if (able && event.target === event.currentTarget) submit.onSubmit()
    },
    onKeyDown: (event: KeyboardEvent<HTMLFormElement>) => {
      const field = event.target
      if (event.key === 'Enter' && field instanceof HTMLInputElement && field.type === 'search')
        event.preventDefault()
    },
  }
  return {
    wrap: (children: ReactNode) => (submit ? <form {...form}>{children}</form> : children),
    problem: submit?.error ? <Problem>{submit.error}</Problem> : null,
    button: (className?: string) =>
      submit ? (
        <Button type="submit" form={id} size="lg" disabled={!able} className={className}>
          {submit.busy ? <Spinner data-icon="inline-start" /> : submit.icon}
          {submit.label}
        </Button>
      ) : null,
  }
}

export function AdaptiveDialog({
  open,
  onOpenChange,
  title,
  size = 'small',
  phone = 'sheet',
  back,
  dismiss = 'cancel',
  submit,
  nav,
  initialFocus,
  finalFocus,
  children,
}: AdaptiveDialogProps) {
  const { t } = useTranslation('common')
  const laptop = useHeldWhile(open, useMediaQuery(LAPTOP))
  const popup = useRef<HTMLDivElement>(null)
  const form = useSubmitForm(submit)
  useClearsToast(open)
  const focus = {
    ...(initialFocus ? { initialFocus } : nav ? { initialFocus: popup } : {}),
    ...(finalFocus === undefined ? {} : { finalFocus }),
  }
  const wayBack = back ? <BackButton label={back.label} onClick={back.onClick} /> : undefined
  if (!laptop && phone === 'page')
    return (
      <PhonePage
        open={open}
        title={title}
        onBack={back?.onClick ?? (() => onOpenChange(false))}
        {...(finalFocus === undefined ? {} : { finalFocus })}
      >
        {form.wrap(children)}
        {form.problem}
        {form.button('w-full')}
      </PhonePage>
    )
  if (!laptop)
    return (
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent
          title={title}
          size={size === 'tall' ? 'tall' : 'fit'}
          dismiss={dismiss}
          back={wayBack}
          {...(initialFocus ? { initialFocus } : {})}
          {...(finalFocus === undefined ? {} : { finalFocus })}
          footer={
            submit ? (
              <>
                {form.problem}
                {form.button('w-full')}
              </>
            ) : null
          }
        >
          {nav?.content}
          {form.wrap(children)}
        </SheetContent>
      </Sheet>
    )
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        ref={popup}
        showCloseButton={false}
        {...focus}
        className={cn(
          'flex max-w-[calc(100vw-2rem)] flex-col gap-0 overflow-hidden p-0 text-base sm:max-w-[calc(100vw-2rem)]',
          SIZES[size],
          nav && 'w-[min(60rem,calc(100vw-10rem))]',
        )}
      >
        <header
          className={cn(
            'flex shrink-0 items-center gap-2 py-3 pr-3',
            back ? 'pl-3' : 'pl-6',
            (size === 'tall' || nav) && 'border-b border-hairline',
          )}
        >
          {wayBack}
          <DialogTitle className="min-w-0 flex-1 text-balance">{title}</DialogTitle>
          <DialogClose
            render={
              <Button variant="ghost" size="icon" aria-label={t('close')} title={t('close')} />
            }
          >
            <X aria-hidden />
          </DialogClose>
        </header>
        <div className={cn('flex min-h-0 flex-1', nav && 'grid grid-cols-[16.5rem_minmax(0,1fr)]')}>
          {nav ? (
            <nav
              aria-label={nav.label}
              className="scrollbar-none flex min-h-0 flex-col gap-5 overflow-y-auto overscroll-contain border-r border-hairline px-3 pt-4 pb-5"
            >
              {nav.content}
            </nav>
          ) : null}
          <div
            className={cn(
              'flex min-h-0 min-w-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain px-6 pb-6 *:shrink-0',
              size === 'tall' || nav ? 'pt-5' : 'pt-1',
            )}
          >
            {form.wrap(children)}
          </div>
        </div>
        {submit || dismiss === 'done' ? (
          <footer className="flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-hairline px-6 py-4">
            {form.problem ? <div className="min-w-0 flex-1">{form.problem}</div> : null}
            {dismiss === 'close' ? null : (
              <DialogClose
                render={<Button variant={dismiss === 'done' ? 'default' : 'ghost'} size="lg" />}
              >
                {t(dismiss === 'done' ? 'done' : 'confirm.cancel')}
              </DialogClose>
            )}
            {form.button()}
          </footer>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}
