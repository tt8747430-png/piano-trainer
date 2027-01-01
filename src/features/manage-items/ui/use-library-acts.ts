import { useLocale } from '@piano/ui/lib'
import { useTranslation } from 'react-i18next'
import {
  arrangeLibrary,
  libraryCatalog,
  usePlaylistName,
  useLibraryStoreApi,
  type CollectionId,
  type LibraryCatalog,
  type ShelvedPlaylist,
} from '@/entities/library'
import {
  editableSongs,
  entryTitles,
  useRepertoire,
  useSongsRepository,
  type PieceId,
} from '@/entities/piece'
import { say, sayUndo } from '@piano/ui'
import { archivePlaylist, restorePlaylist } from '../archive-playlist'
import { archiveSongs, restoreSongs } from '../archive-songs'
import { moveTo, undoMove, type Moving } from '../move-to'
import { orderPlaylists, orderSongs } from '../order'
import { deletePlaylists } from '../delete-playlist'
import { restoreTrashed } from '../restore-song'
import { songFavourites } from '../model/favourites'
import { trashSongs } from '../trash-song'

type NamedPlaylist = Pick<ShelvedPlaylist, 'id' | 'name'>

export function useLibraryActs() {
  const { t } = useTranslation('songs')
  const store = useLibraryStoreApi()
  const repertoire = useRepertoire()
  const songs = useSongsRepository()
  const locale = useLocale()
  const playlistName = usePlaylistName()
  const catalog = (): LibraryCatalog => libraryCatalog(editableSongs(songs))
  const titleOf = (id: PieceId) => {
    const entry = repertoire.entry(id)
    return entry ? entryTitles(entry, locale).primary : id
  }
  const playlistNameOf = (id: CollectionId) => {
    const { playlists } = arrangeLibrary(store.getState(), catalog())
    const playlist = playlists.find((each) => each.id === id)
    return playlist ? playlistName(playlist) : ''
  }
  const placeName = (to: CollectionId | null) =>
    to === null ? t('library.home') : playlistNameOf(to)
  const sayRestored = (names: readonly string[]) => {
    const [title] = names
    if (title === undefined) return
    say(
      names.length === 1
        ? t('library.restored', { title })
        : t('library.restoredMany', { count: names.length }),
    )
  }
  return {
    move: (what: Moving, to: CollectionId | null) => {
      const moves = moveTo(store, catalog(), what, to)
      const count = moves.songs.length + moves.playlists.length
      if (count === 0) return
      const [song] = moves.songs
      const [playlist] = moves.playlists
      const named =
        count > 1 ? null : song ? titleOf(song.id) : playlist ? playlistNameOf(playlist.id) : null
      const left = to === null && moves.playlists.length === 0
      const place = placeName(to)
      const said = left
        ? named
          ? t('library.left', { title: named })
          : t('library.leftMany', { count })
        : named
          ? t('library.moved', { title: named, place })
          : t('library.movedMany', { count, place })
      sayUndo(said, () => undoMove(store, catalog(), moves))
    },
    archive: (ids: readonly PieceId[], playlists: readonly NamedPlaylist[] = []) => {
      const archived = archiveSongs(store, catalog(), ids)
      for (const playlist of playlists) archivePlaylist(store, catalog(), playlist.id)
      const [song] = archived
      const [first] = playlists
      const count = archived.length + playlists.length
      if (count === 0) return
      sayUndo(
        count > 1
          ? t('library.archivedMany', { count })
          : song
            ? t('library.archived', { title: titleOf(song) })
            : t('library.playlistArchived', { name: first ? playlistName(first) : '' }),
        () => {
          for (const playlist of playlists.toReversed())
            restorePlaylist(store, catalog(), playlist.id, true)
          restoreSongs(store, catalog(), archived)
        },
      )
    },
    trash: (ids: readonly PieceId[]) => {
      const { trashed, undo, changes } = trashSongs(store, catalog(), ids)
      const [only] = trashed
      if (!only) return
      sayUndo(
        trashed.length === 1
          ? t('library.trashed', { title: titleOf(only) })
          : t('library.trashedMany', { count: trashed.length }),
        undo,
        changes,
      )
    },
    deletePlaylists: (playlists: readonly ShelvedPlaylist[], ids: readonly PieceId[] = []) => {
      const [first] = playlists
      if (!first) return
      const { songsIn, undo, changes } = deletePlaylists(
        store,
        catalog(),
        playlists.map((each) => each.id),
        ids,
      )
      const count = playlists.length + ids.length
      const name = playlistName(first)
      sayUndo(
        count > 1
          ? t('library.deletedMany', { count })
          : t(`library.playlistDeleted.${songsIn}`, { name }),
        undo,
        changes,
      )
    },
    untrash: (ids: readonly PieceId[]) => {
      restoreTrashed(store, catalog(), ids)
      sayRestored(ids.map(titleOf))
    },
    restore: (ids: readonly PieceId[], playlists: readonly NamedPlaylist[] = []) => {
      for (const playlist of playlists) restorePlaylist(store, catalog(), playlist.id)
      restoreSongs(store, catalog(), ids)
      sayRestored([...ids.map(titleOf), ...playlists.map(playlistName)])
    },
    orderPlaylists: (order: readonly CollectionId[]) => orderPlaylists(store, catalog(), order),
    orderSongs: (playlist: CollectionId, order: readonly PieceId[]) =>
      orderSongs(store, catalog(), playlist, order),
    toggleFavourite: (id: PieceId) => {
      const favourites = songFavourites(store)
      const on = favourites.toggle(id)
      sayUndo(
        t(on ? 'library.favouritedOne' : 'library.unfavouritedOne', { title: titleOf(id) }),
        () => favourites.set([id], !on),
      )
    },
    favourite: (ids: readonly PieceId[], on: boolean) => {
      const favourites = songFavourites(store)
      const changed = favourites.set(ids, on)
      if (changed.length === 0) return
      sayUndo(
        t(on ? 'library.favourited' : 'library.unfavourited', { count: changed.length }),
        () => favourites.set(changed, !on),
      )
    },
  }
}
