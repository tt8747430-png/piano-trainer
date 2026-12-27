import { Heart } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '@piano/ui/lib'
import { NameHeart } from '@/shared/ui'
import { RoundButton } from '@piano/ui'
import type { ShownFavourites } from '../model/favourites'

export function FavouriteButton<T>({
  favourites,
  id,
  round = false,
  className,
}: {
  favourites: ShownFavourites<T>
  id: T
  round?: boolean
  className?: string
}) {
  const { t } = useTranslation('common')
  const favourite = favourites.list.includes(id)
  const label = t(favourite ? 'library.unfavourite' : 'library.favourite')
  const toggle = () => favourites.toggle(id)
  return round ? (
    <RoundButton
      label={label}
      icon={Heart}
      aria-pressed={favourite}
      onClick={toggle}
      className={cn('aria-pressed:text-heart aria-pressed:[&_svg]:fill-current', className)}
    />
  ) : (
    <NameHeart pressed={favourite} label={label} onToggle={toggle} />
  )
}
