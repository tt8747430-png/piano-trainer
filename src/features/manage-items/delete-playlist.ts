import type {
  CollectionId,
  LibraryCatalog,
  LibraryState,
  LibraryStore,
  ShelfState,
} from '@/entities/library'
import type { PieceId } from '@/entities/piece'
import * as edit from './model/layout-edits'
import { trashSongs } from './trash-song'

export interface PlaylistsDeleted {
  readonly songsIn: 'trash' | 'archive' | 'both' | 'none'
  readonly undo: () => void
  readonly changes: (changed: () => void) => () => void
}

const shelfOf = ({
  collections,
  placements,
  playlistOrder,
  home,
  archive,
  trash,
}: LibraryState): ShelfState => ({
  collections,
  placements,
  playlistOrder,
  home,
  archive,
  trash,
})

const sameShelf = (one: ShelfState, other: ShelfState) =>
  one.collections === other.collections &&
  one.placements === other.placements &&
  one.playlistOrder === other.playlistOrder &&
  one.home === other.home &&
  one.archive === other.archive &&
  one.trash === other.trash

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
  const before = shelfOf(store.getState())
  for (const id of playlists) deletePlaylist(store, catalog, id)
  trashSongs(store, catalog, songs)
  const after = shelfOf(store.getState())
  return {
    songsIn: songsWent(before, after),
    undo: () => store.setState(before),
    changes: (changed) =>
      store.subscribe((state) => {
        if (!sameShelf(after, state)) changed()
      }),
  }
}
