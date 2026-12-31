import type { TFunction } from 'i18next'
import type { ShelvedPlaylist } from '@/entities/library'
import { isPiece, type Entry } from '@/entities/piece'
import { favouriteAction } from '@/features/manage-items'
import { ROW_ACTS, type RowAction } from '@piano/ui'
import type { LibraryPage } from '../model/use-library-page'

export function songActions(
  entry: Entry,
  page: LibraryPage,
  t: TFunction<['songs', 'common']>,
): RowAction[] {
  const music = isPiece(entry)
  const actions: (RowAction | false)[] = [
    {
      ...ROW_ACTS.play,
      label: t('library.practise'),
      onSelect: () => page.openSong(entry.id, 'play'),
    },
    music && {
      ...ROW_ACTS.edit,
      label: t('library.editScore'),
      onSelect: () => page.openSong(entry.id, 'edit'),
    },
    page.may('moveOut') && {
      ...ROW_ACTS.move,
      label: t('library.addToPlaylist'),
      onSelect: () => page.moveOne({ songs: [entry.id], playlists: [] }, page.titleOf(entry.id)),
    },
    favouriteAction({
      on: page.favourites.includes(entry.id),
      onToggle: () => page.acts.toggleFavourite(entry.id),
    }),
    music && {
      ...ROW_ACTS.settings,
      label: t('library.settings'),
      onSelect: () => page.openSong(entry.id, 'settings'),
    },
    page.may('archiveSong') && {
      ...ROW_ACTS.archive,
      label: t('library.archive'),
      group: 'away',
      onSelect: () => page.archive([entry.id]),
    },
  ]
  return actions.filter((action): action is RowAction => action !== false)
}

export function playlistActions(
  playlist: ShelvedPlaylist,
  name: string,
  page: LibraryPage,
  t: TFunction<'songs'>,
): RowAction[] {
  const actions: (RowAction | false)[] = [
    page.mayOnPlaylist('renamePlaylist', playlist) && {
      ...ROW_ACTS.edit,
      group: 'look',
      label: t('playlist.edit'),
      onSelect: () => page.editPlaylist(playlist.id),
    },
    page.may('moveOut') && {
      ...ROW_ACTS.move,
      group: 'place',
      label: t('library.moveTo'),
      onSelect: () => page.moveOne({ songs: [], playlists: [playlist.id] }, name),
    },
    page.mayOnPlaylist('archivePlaylist', playlist) && {
      ...ROW_ACTS.archive,
      group: 'away',
      label: t('playlist.archive'),
      onSelect: () => page.acts.archivePlaylist(playlist),
    },
    page.mayOnPlaylist('deletePlaylist', playlist) && {
      ...ROW_ACTS.delete,
      label: t('playlist.delete'),
      onSelect: () => page.deletePlaylist(playlist),
    },
  ]
  return actions.filter((action): action is RowAction => action !== false)
}
