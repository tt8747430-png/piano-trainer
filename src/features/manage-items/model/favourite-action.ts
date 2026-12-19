import { Heart, HeartOff } from 'lucide-react'
import { i18n } from '@/shared/i18n'
import type { RowAction } from '@/shared/ui'

export const favouriteAction = (favourite: boolean, onSelect: () => void): RowAction => ({
  key: 'favourite',
  label: i18n.t(favourite ? 'common:library.unfavourite' : 'common:library.favourite'),
  icon: favourite ? HeartOff : Heart,
  paint: 'sand',
  onSelect,
})
