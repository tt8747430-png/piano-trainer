import { useTranslation } from 'react-i18next'
import {
  arrangeLibrary,
  libraryCatalog,
  useFolderName,
  useLibraryStoreApi,
  type CollectionId,
  type LibraryCatalog,
  type ShelvedFolder,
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
import { archiveFolder, restoreFolder } from '../archive-folder'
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
  const folderName = useFolderName()
  const catalog = (): LibraryCatalog => libraryCatalog(editableSongs(songs))
  const undo = (run: () => void) => ({ label: t('library.undo'), onClick: run })
  const titleOf = (id: PieceId) => {
    const entry = repertoire.entry(id)
    return entry ? entryTitles(entry, locale).primary : id
  }
  const folderNameOf = (id: CollectionId) => {
    const { folders } = arrangeLibrary(store.getState(), catalog())
    const folder = folders.find((each) => each.id === id)
    return folder ? folderName(folder) : ''
  }
  const placeName = (to: CollectionId | null) =>
    to === null ? t('library.home') : folderNameOf(to)
  return {
    move: (what: Moving, to: CollectionId | null) => {
      const moves = moveTo(store, catalog(), what, to)
      const count = moves.songs.length + moves.folders.length
      if (count === 0) return
      const place = placeName(to)
      const [song] = moves.songs
      const [folder] = moves.folders
      const named =
        count > 1 ? null : song ? titleOf(song.id) : folder ? folderNameOf(folder.id) : null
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
    archiveChosen: (ids: readonly PieceId[], folders: readonly ShelvedFolder[]) => {
      const archived = archiveSongs(store, catalog(), ids)
      for (const folder of folders) archiveFolder(store, catalog(), folder.id)
      const [song] = archived
      const [first] = folders
      const count = archived.length + folders.length
      if (count === 0) return
      say(
        count > 1
          ? t('library.archivedMany', { count })
          : song
            ? t('library.archived', { title: titleOf(song) })
            : t('library.playlistArchived', { name: first ? folderName(first) : '' }),
        undo(() => {
          for (const folder of folders.toReversed())
            restoreFolder(store, catalog(), folder.id, true)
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
    archiveFolder: (folder: { id: CollectionId; name?: string }) => {
      archiveFolder(store, catalog(), folder.id)
      say(
        t('library.playlistArchived', { name: folderName(folder) }),
        undo(() => restoreFolder(store, catalog(), folder.id, true)),
      )
    },
    restoreFolder: (folder: { id: CollectionId; name?: string }) => {
      restoreFolder(store, catalog(), folder.id)
      say(t('library.restored', { title: folderName(folder) }))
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
