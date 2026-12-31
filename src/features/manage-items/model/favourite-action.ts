import { i18n } from '@/shared/i18n'
import { ROW_ACTS, type RowAction } from '@piano/ui'
import type { ShownFavourite } from './favourites'

export const favouriteAction = ({ on, onToggle }: ShownFavourite): RowAction => ({
  ...(on ? ROW_ACTS.unfavourite : ROW_ACTS.favourite),
  label: i18n.t(on ? 'common:library.unfavourite' : 'common:library.favourite'),
  onSelect: onToggle,
})
