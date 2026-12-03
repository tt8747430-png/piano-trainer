import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/shared/lib'
import { Popover, PopoverContent, PopoverTrigger } from './primitives/popover'
import { useClearsToast } from './use-clears-toast'

/**
 * A laptop's panel over what opened it, as the canvas's `POPOVER` draws every one (PlayerDesk's
 * Practice and Piano, Go to bar, MIDI keyboard, a song's properties): 16 round, 16 in, 12 between
 * its parts, its title in the sans at 17 over them, no Done (a click outside or Esc closes it).
 * `trigger` opens and closes it itself; without one, `anchor` places it. A phone shows the same
 * body as a bottom sheet. A toast left from before goes as it opens, so none lies over its acts.
 * `band`, hung from the Player's band, is the board's `_HPOP`: 12 in at the top and sides and 8 at
 * the foot, its parts 4 apart, its title 15 semibold 4 over and under, its rows (`GroupRows`
 * `surface="band"`) running to its edges.
 */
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
  /** The button that opens it, as an element or drawn from the props that make it do so. */
  trigger?: ComponentProps<typeof PopoverTrigger>['render']
  /** Its width (PlayerDesk's Practice 420, `w-105`; its Piano 380, `w-95`), and any type of its own. */
  className: string
  /** Hung from the Player's band, in the board's `_HPOP` shape. */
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
      {/* No taller than 760 nor the room below less 16, as the board's POPOVER: Base UI keeps 5 of it, the cap 11. */}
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
