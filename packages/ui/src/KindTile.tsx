import type { LucideIcon } from 'lucide-react'

export function KindTile({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <span
      aria-hidden
      data-slot="kind-tile"
      className="grid size-9 shrink-0 place-items-center rounded-thumb bg-muted text-foreground [&_svg]:size-5"
    >
      <Icon />
    </span>
  )
}
