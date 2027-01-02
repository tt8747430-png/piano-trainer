import type { TFunction } from 'i18next'
import type { ShelvedPlaylist } from '@/entities/library'
import { isPiece, type Entry } from '@/entities/piece'
import { songActions } from '@/features/manage-items'
import { ROW_ACTS, type RowAction } from '@piano/ui'
import type { LibraryPage } from '../model/use-library-page'

export function songRowActions(
  entry: Entry,
  page: LibraryPage,
  t: TFunction<['songs', 'common']>,
): RowAction[] {
  const { id } = entry
  const music = isPiece(entry)
  return songActions(
    {
      play: () => page.openSong(id, 'play'),
      edit: music && (() => page.openSong(id, 'edit')),
      move:
        page.may('moveOut') &&
        (() => page.moveOne({ songs: [id], playlists: [] }, page.titleOf(id))),
      favourite: {
        on: page.favourites.includes(id),
        onToggle: () => page.acts.toggleFavourite(id),
      },
      settings: music && (() => page.openSong(id, 'settings')),
      archive: page.may('archiveSong') && (() => page.acts.archive([id])),
    },
    t,
  )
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
      onSelect: () => page.archivePlaylist(playlist),
    },
    page.mayOnPlaylist('deletePlaylist', playlist) && {
      ...ROW_ACTS.delete,
      label: t('playlist.delete'),
      onSelect: () => page.deletePlaylist(playlist),
    },
  ]
  return actions.filter((action): action is RowAction => action !== false)
}
