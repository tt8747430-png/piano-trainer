import { Heart } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from './lib/cn'
import { NameHeart } from './NameHeart'
import { RoundButton } from './RoundButton'

export function FavouriteButton({
  pressed,
  onToggle,
  round = false,
  className,
}: {
  pressed: boolean
  onToggle: () => void
  round?: boolean
  className?: string
}) {
  const { t } = useTranslation('common')
  const label = t(pressed ? 'library.unfavourite' : 'library.favourite')
  return round ? (
    <RoundButton
      label={label}
      icon={Heart}
      aria-pressed={pressed}
      onClick={onToggle}
      className={cn('aria-pressed:text-heart aria-pressed:[&_svg]:fill-current', className)}
    />
  ) : (
    <NameHeart pressed={pressed} label={label} onToggle={onToggle} />
  )
}
