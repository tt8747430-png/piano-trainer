import { cn } from './lib/cn'

export const PLACE =
  'rounded-control font-medium text-muted-foreground reacts hover:text-foreground focus-visible:-outline-offset-3 chosen:chosen-row'

export const RAIL_PLACE = cn(
  PLACE,
  'relative mx-1.5 flex h-15 shrink-0 cursor-pointer flex-col items-center justify-center gap-1 text-xs/[1.2] whitespace-nowrap text-foreground select-none',
)
