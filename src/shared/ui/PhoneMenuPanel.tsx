import { cn } from '@/shared/lib'
import { ArrowRight, type LucideIcon } from 'lucide-react'
import type { ReactElement, ReactNode } from 'react'
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from './primitives/popover'

/**
 * A row of a phone's ☰ (the kit's `FROW` in a menu: 48 high at 17, 12 in, its parts 16 apart): its glyph,
 * its word, its value at 15 in soft ink, and the ink → of a row that opens a page (none on a row that
 * acts where it stands, as Apple's menu items carry a chevron only into a submenu).
 */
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
  /** The loss (Discard changes): its glyph and name in the warning colour, as the kit's RED. */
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

/** The hairline between ☰'s groups, 12 in, never squeezed by the scrolling column. */
export const PHONE_MENU_RULE = (
  <div role="separator" className="mx-3 my-1 h-px shrink-0 bg-border" />
)

/**
 * ☰ on a phone in the Player and the editor (the kit's `PHMENU`; Flat's ≡ menu, flat-score-editor
 * 083): a panel dropping from ☰ (`trigger`) under the header, never a bottom sheet: its right edge on
 * ☰'s, 24 from the screen's left, 22 round on the page's paper with its lifted shadow, 12 8 in, the
 * song's name centred at its head (17 semibold), then `children` (the save state, Practice | Edit, the
 * rows), its groups 8 apart; it scrolls in the room left under it. A tap outside or Esc closes it.
 */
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
