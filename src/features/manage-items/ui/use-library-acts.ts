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
import { deletePlaylists } from '../delete-playlist'
import { restoreTrashed } from '../restore-song'
import { songFavourites } from '../model/favourites'
import { trashSongs } from '../trash-song'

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
    archive: (ids: readonly PieceId[]) => {
      const archived = archiveSongs(store, catalog(), ids)
      const [only] = archived
      if (!only) return
      sayUndo(
        archived.length === 1
          ? t('library.archived', { title: titleOf(only) })
          : t('library.archivedMany', { count: archived.length }),
        () => restoreSongs(store, catalog(), archived),
      )
    },
    archiveChosen: (ids: readonly PieceId[], playlists: readonly ShelvedPlaylist[]) => {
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
      const trashed = trashSongs(store, catalog(), ids)
      const [only] = trashed
      if (!only) return
      sayUndo(
        trashed.length === 1
          ? t('library.trashed', { title: titleOf(only) })
          : t('library.trashedMany', { count: trashed.length }),
        () => restoreTrashed(store, catalog(), trashed),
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
      const [only] = ids
      if (only)
        say(
          ids.length === 1
            ? t('library.restored', { title: titleOf(only) })
            : t('library.restoredMany', { count: ids.length }),
        )
    },
    restore: (ids: readonly PieceId[]) => {
      restoreSongs(store, catalog(), ids)
      const [only] = ids
      if (only)
        say(
          ids.length === 1
            ? t('library.restored', { title: titleOf(only) })
            : t('library.restoredMany', { count: ids.length }),
        )
    },
    archivePlaylist: (playlist: { id: CollectionId; name?: string }) => {
      archivePlaylist(store, catalog(), playlist.id)
      sayUndo(t('library.playlistArchived', { name: playlistName(playlist) }), () =>
        restorePlaylist(store, catalog(), playlist.id, true),
      )
    },
    restorePlaylist: (playlist: { id: CollectionId; name?: string }) => {
      restorePlaylist(store, catalog(), playlist.id)
      say(t('library.restored', { title: playlistName(playlist) }))
    },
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
      sayUndo(t(on ? 'library.favourited' : 'library.unfavourited', { count: ids.length }), () =>
        favourites.set(changed, !on),
      )
    },
  }
}
