import { cn } from '@piano/ui/lib'
import type { PaletteCategory } from '@/features/edit-score'
import { usePaletteReason } from './use-category-wait'

export function PaletteReason({
  category,
  className,
}: {
  category: PaletteCategory
  className?: string
}) {
  const reason = usePaletteReason(category)
  if (reason === null) return null
  return (
    <p className={cn('shrink-0 text-sm text-pretty text-muted-foreground line-t', className)}>
      {reason}
    </p>
  )
}
