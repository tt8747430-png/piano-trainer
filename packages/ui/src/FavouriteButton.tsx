import { Heart } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from './lib/cn'
import { IconButton } from './IconButton'
import { ROW_CONTROL } from './row-control'

const PLACES = {
  row: cn(ROW_CONTROL, 'text-heart-rest'),
  title: cn(ROW_CONTROL, '[&_svg]:size-5.5'),
} as const

const LOVED = 'aria-pressed:text-heart aria-pressed:[&_svg]:fill-current'

export function FavouriteButton({
  pressed,
  onToggle,
  place = 'title',
  label,
  className,
}: {
  pressed: boolean
  onToggle: () => void
  place?: keyof typeof PLACES | 'bar'
  label?: string
  className?: string
}) {
  const { t } = useTranslation('common')
  const name = label ?? t(pressed ? 'library.unfavourite' : 'library.favourite')
  if (place === 'bar')
    return (
      <IconButton
        label={name}
        icon={Heart}
        aria-pressed={pressed}
        onClick={onToggle}
        className={cn(LOVED, className)}
      />
    )
  return (
    <button
      type="button"
      aria-label={name}
      title={name}
      aria-pressed={pressed}
      onClick={onToggle}
      className={cn(PLACES[place], LOVED, className)}
    >
      <Heart aria-hidden />
    </button>
  )
}
