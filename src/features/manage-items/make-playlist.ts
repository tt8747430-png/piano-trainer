import { freshNumber } from '@/shared/lib'
import type { CoverLook } from '@piano/ui/music'
import {
  DEFAULT_PLAYLIST_LOOK,
  isOwnPlaylist,
  playlistName,
  MOST_PLAYLISTS,
  folderId,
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
  const { collections, archive } = store.getState()
  const archived = archive.flatMap((entry) =>
    entry.kind === 'playlist' ? [entry.playlist, ...entry.subplaylists] : [],
  )
  const held = collections.length + archived.filter(isOwnPlaylist).length
  if (!kept || held >= MOST_PLAYLISTS) return null
  const id = folderId(freshNumber())
  edit.editLibrary(store, catalog, (layout) =>
    edit.addPlaylist(layout, { id, name: kept, look, parent, items: [] }, songs),
  )
  return id
}
