import { Search } from 'lucide-react'
import { Button } from './Button'
import { Kbd } from './primitives/kbd'

export function SearchTrigger({
  label,
  keys,
  onClick,
}: {
  label: string
  keys?: string
  onClick: () => void
}) {
  return (
    <>
      <button
        type="button"
        onClick={onClick}
        className="hidden h-9 w-72 items-center gap-2 rounded-control border border-input bg-card px-3 text-sm text-muted-foreground hover:bg-muted lg:flex"
      >
        <Search aria-hidden className="size-4" />
        <span className="flex-1 truncate text-start">{label}</span>
        {keys ? <Kbd>{keys}</Kbd> : null}
      </button>
      <div className="lg:hidden">
        <Button label={label} icon={Search} tone="ghost" onClick={onClick} />
      </div>
    </>
  )
}
