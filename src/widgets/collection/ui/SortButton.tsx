import { ArrowDown, ArrowUp } from 'lucide-react'
import { cn } from '@piano/ui/lib'

export function SortButton({
  label,
  way,
  onSort,
}: {
  label: string
  way: 'ascending' | 'descending' | null
  onSort: () => void
}) {
  const Arrow = way === 'descending' ? ArrowDown : ArrowUp
  return (
    <button
      type="button"
      onClick={onSort}
      className={cn(
        'flex min-h-10 max-w-full items-center gap-1 rounded-control text-left text-footnote font-semibold text-muted-foreground hover:text-foreground pointer-coarse:min-h-11',
        way && 'text-foreground',
      )}
    >
      <span className="truncate">{label}</span>
      {way ? <Arrow aria-hidden className="size-3.5 shrink-0" /> : null}
    </button>
  )
}
