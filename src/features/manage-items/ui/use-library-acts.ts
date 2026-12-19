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
import { useLocale } from '@/shared/i18n'
import { say } from '@/shared/ui'
import { archivePlaylist, restorePlaylist } from '../archive-playlist'
import { archiveSongs, restoreSongs } from '../archive-songs'
import { moveTo, undoMove, type Moving } from '../move-to'
import { restoreTrashed } from '../restore-song'
import { setFavourites } from '../toggle-favourite'
import { trashSongs } from '../trash-song'

export function useLibraryActs() {
  const { t } = useTranslation('songs')
  const store = useLibraryStoreApi()
  const repertoire = useRepertoire()
  const songs = useSongsRepository()
  const locale = useLocale()
  const playlistName = usePlaylistName()
  const catalog = (): LibraryCatalog => libraryCatalog(editableSongs(songs))
  const undo = (run: () => void) => ({ label: t('library.undo'), onClick: run })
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
      const place = placeName(to)
      const [song] = moves.songs
      const [playlist] = moves.playlists
      const named =
        count > 1 ? null : song ? titleOf(song.id) : playlist ? playlistNameOf(playlist.id) : null
      say(
        named
          ? t('library.moved', { title: named, place })
          : t('library.movedMany', { count, place }),
        undo(() => undoMove(store, catalog(), moves)),
      )
    },
    archive: (ids: readonly PieceId[]) => {
      const archived = archiveSongs(store, catalog(), ids)
      const [only] = archived
      if (!only) return
      say(
        archived.length === 1
          ? t('library.archived', { title: titleOf(only) })
          : t('library.archivedMany', { count: archived.length }),
        undo(() => restoreSongs(store, catalog(), archived)),
      )
    },
    archiveChosen: (ids: readonly PieceId[], playlists: readonly ShelvedPlaylist[]) => {
      const archived = archiveSongs(store, catalog(), ids)
      for (const playlist of playlists) archivePlaylist(store, catalog(), playlist.id)
      const [song] = archived
      const [first] = playlists
      const count = archived.length + playlists.length
      if (count === 0) return
      say(
        count > 1
          ? t('library.archivedMany', { count })
          : song
            ? t('library.archived', { title: titleOf(song) })
            : t('library.playlistArchived', { name: first ? playlistName(first) : '' }),
        undo(() => {
          for (const playlist of playlists.toReversed())
            restorePlaylist(store, catalog(), playlist.id, true)
          restoreSongs(store, catalog(), archived)
        }),
      )
    },
    trash: (ids: readonly PieceId[]) => {
      const trashed = trashSongs(store, catalog(), ids)
      const [only] = trashed
      if (!only) return
      say(
        trashed.length === 1
          ? t('library.trashed', { title: titleOf(only) })
          : t('library.trashedMany', { count: trashed.length }),
        undo(() => restoreTrashed(store, catalog(), trashed)),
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
      say(
        t('library.playlistArchived', { name: playlistName(playlist) }),
        undo(() => restorePlaylist(store, catalog(), playlist.id, true)),
      )
    },
    restorePlaylist: (playlist: { id: CollectionId; name?: string }) => {
      restorePlaylist(store, catalog(), playlist.id)
      say(t('library.restored', { title: playlistName(playlist) }))
    },
    toggleFavourite: (id: PieceId) => {
      const on = !store.getState().favourites.includes(id)
      setFavourites(store, [id], on)
      say(
        t(on ? 'library.favouritedOne' : 'library.unfavouritedOne', { title: titleOf(id) }),
        undo(() => setFavourites(store, [id], !on)),
      )
    },
    favourite: (ids: readonly PieceId[], on: boolean) => {
      const was = store.getState().favourites
      const changed = ids.filter((id) => was.includes(id) !== on)
      setFavourites(store, ids, on)
      say(
        t(on ? 'library.favourited' : 'library.unfavourited', { count: ids.length }),
        undo(() => setFavourites(store, changed, !on)),
      )
    },
  }
}
