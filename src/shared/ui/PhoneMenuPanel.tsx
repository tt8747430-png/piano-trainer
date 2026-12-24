import { cn } from '@/shared/lib'
import { ArrowRight, type LucideIcon } from 'lucide-react'
import type { ReactElement, ReactNode } from 'react'
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from './primitives/popover'

export function PhoneMenuRow({
  icon: Icon,
  label,
  value,
  opens = true,
  destructive = false,
  inCard = false,
  onClick,
}: {
  icon: LucideIcon
  label: string
  value?: string | undefined
  opens?: boolean
  destructive?: boolean
  inCard?: boolean
  onClick(): void
}) {
  return (
    <button
      type="button"
      aria-label={value ? `${label}, ${value}` : undefined}
      onClick={onClick}
      className={cn(
        'flex min-h-12 w-full shrink-0 cursor-pointer items-center gap-4 text-left',
        inCard
          ? 'px-4 text-base transition-colors duration-quick hover:duration-0 ease-out hover:bg-foreground/[0.04] focus-visible:-outline-offset-3'
          : 'rounded-thumb px-3 text-[1.0625rem] hover:bg-muted/60',
        destructive ? 'text-destructive' : 'text-foreground',
      )}
    >
      <Icon aria-hidden className="size-6 shrink-0" strokeWidth={2} />
      <span className={cn('truncate', value ? 'max-w-3/4 shrink-0' : 'min-w-0 flex-1')}>
        {label}
      </span>
      {value ? (
        <span
          className={cn(
            'min-w-0 flex-1 truncate text-end text-muted-foreground tabular-nums',
            inCard ? 'text-base' : 'text-subhead',
          )}
        >
          {value}
        </span>
      ) : null}
      {opens ? <ArrowRight aria-hidden className="size-5.5 shrink-0" strokeWidth={2} /> : null}
    </button>
  )
}

export function PhonePageLinks({ label, children }: { label: string; children: ReactNode }) {
  return (
    <nav aria-label={label} className="card flex flex-col overflow-hidden rows-line">
      {children}
    </nav>
  )
}

export function PhoneMenuRule() {
  return <div role="separator" className="mx-3 my-1 h-px shrink-0 bg-border" />
}

export function PhoneMenuPanel({
  open,
  onOpenChange,
  title,
  trigger,
  children,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  trigger: ReactElement
  children: ReactNode
}) {
  return (
    <Popover open={open} onOpenChange={onOpenChange} modal>
      <PopoverTrigger render={trigger} />
      <PopoverContent
        align="end"
        sideOffset={4}
        aria-label={title}
        className="max-h-[calc(var(--available-height)-3rem)] w-[calc(100vw-2rem)] max-w-none gap-2 overflow-y-auto overscroll-contain rounded-sheet px-2 py-3 text-base scroll-hint elevation-menu!"
      >
        <PopoverTitle className="px-3 pt-1 text-center font-sans text-lg/5.5 font-semibold">
          {title}
        </PopoverTitle>
        {children}
      </PopoverContent>
    </Popover>
  )
}
