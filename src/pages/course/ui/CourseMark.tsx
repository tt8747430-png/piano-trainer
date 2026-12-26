import { Library } from 'lucide-react'
import { cn } from '@/shared/lib'
import { type CoverLook, PAINT } from '@/shared/ui'

export function CourseMark({ look }: { look: CoverLook }) {
  return (
    <span
      className={cn(
        'grid size-16 shrink-0 place-items-center rounded-card picture-edge',
        PAINT[look.paint].fill,
      )}
    >
      <Library aria-hidden className="size-6.5" />
    </span>
  )
}
