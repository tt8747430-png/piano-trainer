import { useDroppable } from '@dnd-kit/core'
import type { LucideIcon } from 'lucide-react'
import { cn } from '@piano/ui/lib'
import { ZONE } from '../model/library-dnd'

export function DropZone({
  zone,
  label,
  icon: Icon,
  className,
}: {
  zone: string
  label: string
  icon: LucideIcon
  className?: string
}) {
  const { setNodeRef, isOver } = useDroppable({ id: `${ZONE}${zone}` })
  return (
    <div
      ref={setNodeRef}
      data-drop={isOver ? '' : undefined}
      data-slot="drop-zone"
      className={cn(
        'flex h-14 min-w-24 flex-1 flex-col items-center justify-center gap-0.5 rounded-control border border-dashed border-input px-3 text-xs transition-colors duration-quick hover:duration-0 ease-out data-drop:border-solid data-drop:border-chosen-solid data-drop:bg-chosen-solid/15',
        className,
      )}
    >
      <Icon aria-hidden className="size-5" />
      <span className="max-w-40 truncate">{label}</span>
    </div>
  )
}
