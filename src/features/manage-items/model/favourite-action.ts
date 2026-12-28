import { Heart, HeartOff } from 'lucide-react'
import { i18n } from '@/shared/i18n'
import type { RowAction } from '@piano/ui'
import type { ShownFavourite } from './favourites'

export const favouriteAction = ({ on, onToggle }: ShownFavourite): RowAction => ({
  key: 'favourite',
  label: i18n.t(on ? 'common:library.unfavourite' : 'common:library.favourite'),
  icon: on ? HeartOff : Heart,
  paint: 'sand',
  onSelect: onToggle,
})
