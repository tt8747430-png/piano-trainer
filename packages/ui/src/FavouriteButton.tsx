import { Heart } from 'lucide-react'
import { use } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from './Button'
import { ButtonPlaceContext } from './button-place'
import { cn } from './lib/cn'

export function FavouriteButton({
  on,
  onToggle,
  label,
}: {
  on: boolean
  onToggle: () => void
  label?: string
}) {
  const { t } = useTranslation('common')
  const inRow = use(ButtonPlaceContext) === 'row'
  return (
    <Button
      label={label ?? t(on ? 'library.unfavourite' : 'library.favourite')}
      icon={Heart}
      pressed={on}
      pressedTone="red"
      onClick={onToggle}
      className={cn(inRow && !on && 'text-input hover:text-heart')}
    />
  )
}
