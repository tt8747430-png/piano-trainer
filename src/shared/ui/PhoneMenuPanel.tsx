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
  onClick,
}: {
  icon: LucideIcon
  label: string
  value?: string | undefined
  opens?: boolean
  destructive?: boolean
  onClick(): void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex min-h-12 w-full shrink-0 cursor-pointer items-center gap-4 rounded-thumb px-3 text-left text-[1.0625rem] hover:bg-muted/60',
        destructive ? 'text-destructive' : 'text-foreground',
      )}
    >
      <Icon aria-hidden className="size-6 shrink-0" strokeWidth={2} />
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {value ? (
        <span className="shrink-0 text-[0.9375rem] text-muted-foreground tabular-nums">
          {value}
        </span>
      ) : null}
      {opens ? <ArrowRight aria-hidden className="size-5.5 shrink-0" strokeWidth={2} /> : null}
    </button>
  )
}

export const PHONE_MENU_RULE = (
  <div role="separator" className="mx-3 my-1 h-px shrink-0 bg-border" />
)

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
        className="max-h-[calc(var(--available-height)-3rem)] w-[calc(100vw-2rem)] max-w-none gap-2 overflow-y-auto overscroll-contain rounded-sheet px-2 py-3 text-base shadow-[0_0_0_1px_rgba(51,41,33,.06),0_18px_48px_-12px_rgba(51,41,33,.38)]"
      >
        <PopoverTitle className="px-3 pt-1 text-center font-sans text-[1.0625rem]/5.5 font-semibold">
          {title}
        </PopoverTitle>
        {children}
      </PopoverContent>
    </Popover>
  )
}
