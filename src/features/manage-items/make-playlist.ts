import type { CoverLook } from '@piano/ui/music'
import {
  DEFAULT_PLAYLIST_LOOK,
  playlistName,
  MOST_PLAYLISTS,
  madeCollectionId,
  type CollectionId,
  type LibraryCatalog,
  type LibraryStore,
} from '@/entities/library'
import type { PieceId } from '@/entities/piece'
import * as edit from './model/layout-edits'

export function makePlaylist(
  store: LibraryStore,
  catalog: LibraryCatalog,
  { name, look = DEFAULT_PLAYLIST_LOOK }: { name: string; look?: CoverLook },
  { songs = [], parent = null }: { songs?: readonly PieceId[]; parent?: CollectionId | null } = {},
): CollectionId | null {
  const kept = playlistName(name)
  const { collections, placements, archive, nextPlaylist } = store.getState()
  const held =
    collections.length +
    placements.length +
    archive.reduce(
      (sum, entry) => sum + (entry.kind === 'playlist' ? 1 + entry.subplaylists.length : 0),
      0,
    )
  if (!kept || held >= MOST_PLAYLISTS) return null
  const id = madeCollectionId(nextPlaylist)
  edit.editLibrary(store, catalog, (layout) =>
    edit.addPlaylist(layout, { id, name: kept, look, parent, items: [] }, songs),
  )
  store.setState({ nextPlaylist: nextPlaylist + 1 })
  return id
}
