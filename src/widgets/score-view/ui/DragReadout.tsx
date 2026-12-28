import { TIP_LOOK } from '@piano/ui'
import { cn } from '@piano/ui/lib'

export function DragReadout({ left, top, place }: { left: number; top: number; place: string }) {
  return (
    <span
      aria-hidden
      className={cn(TIP_LOOK, 'pointer-events-none absolute -translate-y-full whitespace-nowrap')}
      style={{ left, top }}
    >
      {place}
    </span>
  )
}
