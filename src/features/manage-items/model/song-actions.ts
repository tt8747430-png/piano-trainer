import type { TFunction } from 'i18next'
import { ROW_ACTS, type RowAction } from '@piano/ui'
import { favouriteAction } from './favourite-action'
import type { ShownFavourite } from './favourites'

type Act = (() => void) | false | undefined

export interface SongActs {
  readonly play?: Act
  readonly edit?: Act
  readonly move?: Act
  readonly favourite?: ShownFavourite
  readonly settings?: Act
  readonly archive?: Act
  readonly restore?: Act
}

export function songActions(
  { favourite, ...acts }: SongActs,
  t: TFunction<['songs', 'common']>,
): RowAction[] {
  const action = (look: Omit<RowAction, 'onSelect'>, act: Act): RowAction[] =>
    act ? [{ ...look, onSelect: act }] : []
  return [
    ...action({ ...ROW_ACTS.play, label: t('library.practise') }, acts.play),
    ...action({ ...ROW_ACTS.edit, label: t('library.editScore') }, acts.edit),
    ...action({ ...ROW_ACTS.move, label: t('library.addToPlaylist') }, acts.move),
    ...(favourite ? [favouriteAction(favourite)] : []),
    ...action({ ...ROW_ACTS.settings, label: t('library.settings') }, acts.settings),
    ...action({ ...ROW_ACTS.archive, label: t('library.archive'), group: 'away' }, acts.archive),
    ...action({ ...ROW_ACTS.restore, label: t('library.restore'), group: 'away' }, acts.restore),
  ]
}
