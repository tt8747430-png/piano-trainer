import type { LucideIcon } from 'lucide-react'
import { Toggle } from './primitives/toggle'

export function SheetOption({
  label,
  pressed,
  onPressedChange,
  icon: Icon,
  glyph,
}: {
  label: string
  pressed: boolean
  onPressedChange: (on: boolean) => void
} & ({ icon: LucideIcon; glyph?: never } | { glyph: string; icon?: never })) {
  return (
    <Toggle
      pressed={pressed}
      onPressedChange={onPressedChange}
      aria-label={label}
      title={label}
      className="size-11 rounded-pill border-transparent bg-transparent px-0 text-muted-foreground choice"
    >
      {Icon ? (
        <Icon aria-hidden />
      ) : (
        <span aria-hidden className="font-display text-sm font-semibold whitespace-nowrap">
          {glyph}
        </span>
      )}
    </Toggle>
  )
}
