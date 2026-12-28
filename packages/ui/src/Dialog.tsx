import { useWayBack } from './use-way-back'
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
import { Button, type ButtonIcon } from './Button'
import { firstField } from './first-field'
import { PhonePage } from './PhonePage'
import { Dialog as Modal, DialogClose, DialogContent, DialogTitle } from './primitives/dialog'
import { StatusMessage } from './StatusMessage'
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
  readonly icon?: ButtonIcon | undefined
  readonly disabled?: boolean
  readonly busy?: boolean
  readonly error?: string | null | undefined
}

type DialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  size?: keyof typeof SIZES
  back?: { readonly label?: string; readonly onClick: () => void } | undefined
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
    field: () => firstField(document.getElementById(id)),
    wrap: (children: ReactNode) => (submit ? <form {...form}>{children}</form> : children),
    problem: submit?.error ? <StatusMessage look="line" title={submit.error} /> : null,
    button: (className?: string) =>
      submit ? (
        <Button
          type="submit"
          form={id}
          size="large"
          {...(submit.icon ? { icon: submit.icon } : {})}
          waiting={submit.busy === true}
          disabled={submit.disabled === true}
          className={className}
        >
          {submit.label}
        </Button>
      ) : null,
  }
}

export function Dialog({
  open,
  onOpenChange,
  title,
  size = 'small',
  phone = 'sheet',
  back,
  dismiss,
  submit,
  nav,
  initialFocus,
  finalFocus,
  children,
}: DialogProps) {
  const wayBack = useWayBack(back)
  const { t } = useTranslation('common')
  const laptop = useHeldWhile(open, useMediaQuery(LAPTOP))
  const popup = useRef<HTMLDivElement>(null)
  const form = useSubmitForm(submit)
  useClearsToast(open)
  const cancels = submit !== undefined && (dismiss ?? 'cancel') === 'cancel'
  const footCloses = cancels || dismiss === 'done'
  const phoneFocus = initialFocus ?? (submit ? () => form.field() ?? true : undefined)
  const focus = {
    initialFocus:
      initialFocus ?? (nav ? popup : () => firstField(popup.current) ?? popup.current ?? true),
    ...(finalFocus === undefined ? {} : { finalFocus }),
  }
  if (!laptop && phone === 'page')
    return (
      <PhonePage
        open={open}
        title={title}
        onBack={back?.onClick ?? (() => onOpenChange(false))}
        {...(phoneFocus ? { initialFocus: phoneFocus } : {})}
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
          dismiss={dismiss ?? (submit ? 'cancel' : 'done')}
          back={back}
          {...(phoneFocus ? { initialFocus: phoneFocus } : {})}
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
    <Modal open={open} onOpenChange={onOpenChange}>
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
            'flex min-h-17 shrink-0 items-center gap-2 py-3 pr-3',
            back ? 'pl-3' : 'pl-6',
            (size === 'tall' || nav) && 'border-b border-border',
          )}
        >
          {back ? <Button {...wayBack} /> : null}
          <DialogTitle className="min-w-0 flex-1 text-balance">{title}</DialogTitle>
          {footCloses ? null : (
            <DialogClose render={<Button tone="ghost" icon={X} label={t('close')} />} />
          )}
        </header>
        <div className={cn('flex min-h-0 flex-1', nav && 'grid grid-cols-[16.5rem_minmax(0,1fr)]')}>
          {nav ? (
            <nav
              aria-label={nav.label}
              className="scrollbar-none flex min-h-0 flex-col gap-4 overflow-y-auto overscroll-contain border-r border-border px-3 pt-4 pb-4"
            >
              {nav.content}
            </nav>
          ) : null}
          <div
            className={cn(
              'flex min-h-0 min-w-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain px-6 pb-6 *:shrink-0',
              size === 'tall' || nav ? 'pt-4' : 'pt-1',
            )}
          >
            {form.wrap(children)}
          </div>
        </div>
        {submit || footCloses ? (
          <footer className="flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-border px-6 py-4">
            {form.problem ? <div className="min-w-0 flex-1">{form.problem}</div> : null}
            {footCloses ? (
              <DialogClose
                render={
                  <Button tone={cancels ? 'ghost' : 'primary'} size="large">
                    {t(cancels ? 'confirm.cancel' : 'done')}
                  </Button>
                }
              />
            ) : null}
            {form.button()}
          </footer>
        ) : null}
      </DialogContent>
    </Modal>
  )
}
