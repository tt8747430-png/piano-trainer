import type { ComponentProps } from 'react'
import { cn } from '@/shared/lib'
import { SelectTrigger, SelectValue } from './primitives/select'

const QUIET =
  'h-10 pointer-coarse:h-11 gap-1 border-0 bg-transparent ps-3 pe-2 text-[0.9375rem] hover:bg-muted data-popup-open:bg-muted [&>svg:last-child]:opacity-55'

export function DropdownTrigger({
  label,
  bare = false,
  quiet = false,
  className,
  children,
}: {
  label: string
  bare?: boolean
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
