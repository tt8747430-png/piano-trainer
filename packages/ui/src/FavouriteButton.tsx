import { Heart } from 'lucide-react'
import { use } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from './Button'
import { ButtonPlaceContext } from './button-place'

export function FavouriteButton({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  const { t } = useTranslation('common')
  const inRow = use(ButtonPlaceContext) === 'row'
  const resting = inRow ? 'text-input hover:text-heart' : ''
  return (
    <Button
      label={t(on ? 'library.unfavourite' : 'library.favourite')}
      icon={Heart}
      onClick={onToggle}
      className={on ? 'text-heart hover:text-heart [&_svg]:fill-current' : resting}
    />
  )
}
