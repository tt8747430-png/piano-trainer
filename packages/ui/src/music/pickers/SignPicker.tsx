import { Check, X } from 'lucide-react'
import { useState, type ReactElement, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '../../lib/cn'
import { useMediaQuery, LAPTOP } from '../../lib/use-media-query'
import { InfoTip } from '../../InfoTip'
import { Sheet, SheetContent, SheetTrigger } from '../../Sheet'
import { Button } from '../../primitives/button'
import { Popover, PopoverContent, PopoverTrigger } from '../../primitives/popover'

function PickerHead({
  title,
  description,
  info,
  onClose,
}: {
  title: string
  description?: string | undefined
  info?: ReactNode
  onClose: () => void
}) {
  const { t } = useTranslation('common')
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="flex min-w-0 flex-col gap-0.5">
        <h2 className="flex items-center gap-1.5 font-display text-xl leading-tight font-semibold text-pretty">
          {title}
          {info ? <InfoTip name={title}>{info}</InfoTip> : null}
        </h2>
        {description ? (
          <p className="text-sm leading-snug text-pretty text-muted-foreground">{description}</p>
        ) : null}
      </div>
      <Button
        variant="ghost"
        size="icon"
        className="-me-2 -mt-1 shrink-0"
        aria-label={t('close')}
        title={t('close')}
        onClick={onClose}
      >
        <X aria-hidden />
      </Button>
    </div>
  )
}

export function SignPicker({
  title,
  description,
  info,
  wide = false,
  opens = 'click',
  trigger,
  onOpenChange,
  children,
}: {
  opens?: 'click' | 'double'
  onOpenChange?: (open: boolean) => void
  title: string
  description?: string | undefined
  info?: ReactNode
  wide?: boolean
  trigger: ReactElement
  children: ReactNode | ((close: () => void) => ReactNode)
}) {
  const laptop = useMediaQuery(LAPTOP)
  const [open, setOpen] = useState(false)
  const turn = (next: boolean) => {
    setOpen(next)
    onOpenChange?.(next)
  }
  const close = () => turn(false)
  const change = (next: boolean, event: Event) => {
    if (next && opens === 'double' && event instanceof MouseEvent && event.detail < 2) return
    turn(next)
  }
  const body = typeof children === 'function' ? children(close) : children
  if (laptop)
    return (
      <Popover open={open} onOpenChange={(next, details) => change(next, details.event)}>
        <PopoverTrigger render={trigger} />
        <PopoverContent
          aria-label={title}
          align="start"
          className={cn(
            'max-h-(--available-height) max-w-[calc(100vw-1rem)] gap-4 overflow-y-auto overscroll-contain p-5',
            wide ? 'w-[30rem]' : 'w-96',
          )}
        >
          <PickerHead title={title} description={description} info={info} onClose={close} />
          {body}
        </PopoverContent>
      </Popover>
    )
  return (
    <Sheet open={open} onOpenChange={change}>
      <SheetTrigger render={trigger} />
      <SheetContent
        title={title}
        {...(description ? { description } : {})}
        info={info}
        dismiss="cancel"
      >
        <div className="flex flex-col gap-4">{body}</div>
      </SheetContent>
    </Sheet>
  )
}

export function PickerActions({
  onCancel,
  onApply,
  changed,
}: {
  onCancel: () => void
  onApply: () => void
  changed: boolean
}) {
  const { t } = useTranslation('editor')
  return (
    <div className="flex justify-end gap-2">
      <Button
        variant="ghost"
        size="icon"
        className="size-12 text-destructive hover:text-destructive [&_svg]:size-7"
        aria-label={t('picker.cancel')}
        title={t('picker.cancel')}
        onClick={onCancel}
      >
        <X aria-hidden />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        className="size-12 text-link elevation-thumb hover:text-link disabled:shadow-none [&_svg]:size-7"
        aria-label={t('picker.apply')}
        title={t('picker.apply')}
        disabled={!changed}
        onClick={onApply}
      >
        <Check aria-hidden />
      </Button>
    </div>
  )
}
