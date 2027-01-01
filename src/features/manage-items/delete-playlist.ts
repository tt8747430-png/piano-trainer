import type { CollectionId, LibraryCatalog, LibraryStore, ShelfState } from '@/entities/library'
import type { PieceId } from '@/entities/piece'
import * as edit from './model/layout-edits'
import { changeShelf, type ShelfChange } from './model/shelf-change'
import { trashSongs } from './trash-song'

interface PlaylistsDeleted extends Pick<ShelfChange, 'undo' | 'changes'> {
  readonly songsIn: 'trash' | 'archive' | 'both' | 'none'
}

const songsArchived = ({ archive }: ShelfState) =>
  archive.filter((entry) => entry.kind === 'song').length

function songsWent(before: ShelfState, after: ShelfState): PlaylistsDeleted['songsIn'] {
  const trashed = after.trash.length > before.trash.length
  const archived = songsArchived(after) > songsArchived(before)
  if (trashed && archived) return 'both'
  if (trashed) return 'trash'
  return archived ? 'archive' : 'none'
}

export function deletePlaylist(
  store: LibraryStore,
  catalog: LibraryCatalog,
  id: CollectionId,
): void {
  edit.editLibrary(store, catalog, (layout) => edit.dropPlaylist(layout, id, catalog, Date.now()))
}

export function deletePlaylists(
  store: LibraryStore,
  catalog: LibraryCatalog,
  playlists: readonly CollectionId[],
  songs: readonly PieceId[],
): PlaylistsDeleted {
  const { before, after, undo, changes } = changeShelf(store, () => {
    for (const id of playlists) deletePlaylist(store, catalog, id)
    trashSongs(store, catalog, songs)
  })
  return { songsIn: songsWent(before, after), undo, changes }
}
