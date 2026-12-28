import { Bookmark } from 'lucide-react'

export function SavesCount({ count, label }: { count: number; label: string }) {
  return (
    <span className="flex shrink-0 items-center gap-1 tabular-nums">
      <Bookmark aria-hidden className="size-4" />
      <span aria-hidden>{count}</span>
      <span className="sr-only">{label}</span>
    </span>
  )
}
