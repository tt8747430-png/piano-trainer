import { Heart } from 'lucide-react'
import { cn } from '@/shared/lib'
import { ROW_CONTROL } from './library-row-class'

export function HeartToggle({
  pressed,
  label,
  onToggle,
  className,
}: {
  pressed: boolean
  label: string
  onToggle: () => void
  className?: string
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      onClick={onToggle}
      className={cn(
        ROW_CONTROL,
        'text-heart-rest aria-pressed:text-heart aria-pressed:[&_svg]:fill-current',
        className,
      )}
    >
      <Heart aria-hidden />
    </button>
  )
}
