import { Search } from 'lucide-react'
import { RoundButton } from './RoundButton'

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
        className="hidden h-9 w-64 items-center gap-2 rounded-control border border-input bg-card px-3 text-sm text-muted-foreground hover:bg-muted lg:flex"
      >
        <Search aria-hidden className="size-4" />
        <span className="flex-1 text-start">{label}</span>
        {keys ? <kbd className="font-sans text-footnote">{keys}</kbd> : null}
      </button>
      <div className="lg:hidden">
        <RoundButton label={label} icon={Search} variant="ghost" onClick={onClick} />
      </div>
    </>
  )
}
