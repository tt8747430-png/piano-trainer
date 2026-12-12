import { OpensMark } from './NavMarks'
import { SheetTrigger } from './Sheet'

export function SheetRowTrigger({ label, value }: { label: string; value: string }) {
  return (
    <SheetTrigger
      render={
        <button
          type="button"
          className="-mx-2 flex min-h-11 w-[calc(100%+1rem)] items-center justify-between gap-3 rounded-control px-2 text-left transition-colors duration-quick hover:duration-0 ease-out hover:bg-muted"
        />
      }
    >
      <span className="min-w-0 text-foreground">{label}</span>
      <span className="flex shrink-0 items-center gap-1 text-muted-foreground tabular-nums">
        {value}
        <OpensMark />
      </span>
    </SheetTrigger>
  )
}
