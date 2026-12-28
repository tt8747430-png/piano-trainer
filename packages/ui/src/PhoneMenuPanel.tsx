import type { ReactElement, ReactNode } from 'react'
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from './primitives/popover'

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
        className="max-h-[calc(var(--available-height)-3rem)] landscape-phone:max-h-(--available-height) w-[calc(100vw-2rem)] max-w-none gap-2 overflow-y-auto overscroll-contain rounded-window px-2 py-3 text-base scroll-hint"
      >
        <PopoverTitle className="px-3 pt-1 text-center font-sans text-lg/5.5 font-semibold">
          {title}
        </PopoverTitle>
        {children}
      </PopoverContent>
    </Popover>
  )
}
