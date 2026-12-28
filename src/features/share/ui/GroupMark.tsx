import { groupTile } from './group-tile'
import { cn } from '@piano/ui/lib'
import { PAINT } from '@piano/ui'

export function GroupMark({
  look,
  className,
}: {
  look: { readonly picture: string; readonly paint: string }
  className?: string
}) {
  const { icon: Icon, paint } = groupTile(look)
  return (
    <span
      aria-hidden
      className={cn(
        'grid size-16 shrink-0 place-items-center rounded-card',
        PAINT[paint].full,
        PAINT[paint].onFull,
        className,
      )}
    >
      <Icon className="size-8" />
    </span>
  )
}
