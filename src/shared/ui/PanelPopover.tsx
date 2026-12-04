import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/shared/lib'
import { Popover, PopoverContent, PopoverTrigger } from './primitives/popover'
import { useClearsToast } from './use-clears-toast'

export function PanelPopover({
  title,
  open,
  onOpenChange,
  trigger,
  className,
  band = false,
  children,
  ...place
}: {
  title: string
  open: boolean
  onOpenChange: (open: boolean) => void
  trigger?: ComponentProps<typeof PopoverTrigger>['render']
  className: string
  band?: boolean
  children: ReactNode
} & Pick<
  ComponentProps<typeof PopoverContent>,
  'side' | 'align' | 'sideOffset' | 'alignOffset' | 'anchor' | 'initialFocus' | 'collisionAvoidance'
>) {
  useClearsToast(open)
  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      {trigger ? <PopoverTrigger render={trigger} /> : null}
      <PopoverContent
        sideOffset={8}
        {...place}
        aria-label={title}
        className={cn(
          'max-h-[min(47.5rem,calc(var(--available-height)-11px))] overflow-y-auto rounded-menu',
          band ? 'gap-1 px-3 pt-3 pb-2' : 'gap-3 p-4',
          className,
        )}
      >
        <h2
          className={cn('font-sans font-semibold', band ? 'py-1 text-[0.9375rem]/5' : 'text-lg/5')}
        >
          {title}
        </h2>
        {children}
      </PopoverContent>
    </Popover>
  )
}
