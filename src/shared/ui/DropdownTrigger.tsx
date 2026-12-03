import type { ComponentProps } from 'react'
import { cn } from '@/shared/lib'
import { SelectTrigger, SelectValue } from './primitives/select'

/**
 * A value in a row that opens its list, as the board's SELROW: no box, 40 tall, 12 round, 12 in and
 * 8 at its end, the value in the row's size and weight, ⌃⌄ soft; the sand under the pointer and
 * while its list is open.
 */
const QUIET =
  'h-10 gap-1 border-0 bg-transparent ps-3 pe-2 text-[0.9375rem] hover:bg-muted data-popup-open:bg-muted [&>svg:last-child]:opacity-55'

/**
 * A pop-up button's face: its label in soft ink, then the value (`children` writes it). `bare`, under
 * a name already printed, it shows the value alone and keeps its label for a screen reader.
 */
export function DropdownTrigger({
  label,
  bare = false,
  quiet = false,
  className,
  children,
}: {
  label: string
  bare?: boolean
  /** In a band popover's row: the board's SELROW value, no box. */
  quiet?: boolean
  className?: string | undefined
  children?: ComponentProps<typeof SelectValue>['children']
}) {
  return (
    <SelectTrigger aria-label={label} className={cn(quiet && QUIET, className)}>
      {bare ? null : (
        <span aria-hidden className="text-muted-foreground">
          {label}
        </span>
      )}
      <SelectValue
        className={cn(
          'block min-w-0 flex-1 truncate text-left',
          quiet ? 'font-normal' : 'font-semibold',
        )}
      >
        {children}
      </SelectValue>
    </SelectTrigger>
  )
}
