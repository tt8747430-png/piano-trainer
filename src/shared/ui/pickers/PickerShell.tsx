import { ChevronsUpDown } from 'lucide-react'
import { useId, useState, type ReactElement, type ReactNode } from 'react'
import { cn, useMediaQuery } from '@/shared/lib'
import { Popover, PopoverContent, PopoverTrigger } from '../primitives/popover'
import { Sheet, SheetContent, SheetTrigger } from '../Sheet'
import { PICKER_START_HOOK, type PickerStart } from './picker-start'

const SHEET_WIDTH = '(max-width: 29.99rem)'

interface PickerPanel {
  close(): void
  start: PickerStart
}

const PICKER_TRIGGER =
  'relative inline-flex h-11 min-w-0 max-w-full items-center gap-2 rounded-control border border-border bg-card px-3 text-base whitespace-nowrap transition-colors duration-quick hover:duration-0 ease-out select-none hover:bg-muted data-popup-open:bg-muted'

export function PickerShell({
  label,
  value,
  spoken,
  bare = false,
  wide = false,
  title = false,
  trigger: ownTrigger,
  className,
  children,
}: {
  label: string
  value: ReactNode
  spoken: string
  bare?: boolean
  wide?: boolean
  title?: boolean
  trigger?: ReactElement
  className?: string
  children: (panel: PickerPanel) => ReactNode
}) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const sheet = useMediaQuery(SHEET_WIDTH)
  const focus = () => {
    const start = document.querySelector<HTMLElement>(PICKER_START_HOOK.is(id))
    return (
      (start?.hasAttribute('tabindex')
        ? start
        : start?.querySelector<HTMLElement>('[tabindex="0"]')) ?? true
    )
  }
  const panel = { close: () => setOpen(false), start: PICKER_START_HOOK.on(id) }
  const name = bare || title ? `${spoken}, ${label}` : `${label}: ${spoken}`
  const face = (
    <>
      {bare || title ? null : (
        <span aria-hidden className="text-muted-foreground">
          {label}
        </span>
      )}
      <span aria-hidden className="min-w-0 truncate font-bold">
        {value}
      </span>
      {title ? (
        <TitleChevrons />
      ) : (
        <ChevronsUpDown aria-hidden className="size-4 shrink-0 text-muted-foreground" />
      )}
      <span className="sr-only">{name}</span>
    </>
  )
  const trigger = ownTrigger ?? (
    <button
      type="button"
      aria-haspopup="dialog"
      className={cn(PICKER_TRIGGER, title && TITLE_PART, className)}
    />
  )
  if (sheet) {
    return (
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger render={trigger}>{ownTrigger ? undefined : face}</SheetTrigger>
        <SheetContent title={label} initialFocus={focus}>
          {open ? children(panel) : null}
        </SheetContent>
      </Sheet>
    )
  }
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger render={trigger}>{ownTrigger ? undefined : face}</PopoverTrigger>
      <PopoverContent
        aria-label={label}
        align="start"
        initialFocus={focus}
        className={cn(
          'max-h-(--available-height) overflow-y-auto',
          wide ? 'w-[min(24rem,calc(100vw-2rem))]' : 'w-[min(20rem,calc(100vw-2rem))]',
        )}
      >
        {children(panel)}
      </PopoverContent>
    </Popover>
  )
}

const TITLE_PART =
  'h-auto min-h-12 max-w-full items-center gap-2 whitespace-normal [&>span]:min-w-0 [&>span]:text-left [&>span]:text-balance rounded-card [&>span]:flex [&>span]:items-center border-0 bg-muted pt-0.5 pe-2 pb-1 ps-3 font-display text-5xl leading-[1.1] font-bold hover:bg-muted md:text-[3.5rem] [&>span]:font-bold'

function TitleChevrons() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 12 18"
      width={10}
      height={15}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0 self-center text-foreground opacity-55"
    >
      <path d="m2.5 6.5 3.5-3.5 3.5 3.5M2.5 11.5l3.5 3.5 3.5-3.5" />
    </svg>
  )
}
