import type { CoverLook } from '@piano/ui/music'
import {
  playlistName,
  type CollectionId,
  type LibraryCatalog,
  type LibraryStore,
} from '@/entities/library'
import * as edit from './model/layout-edits'

export function editPlaylist(
  store: LibraryStore,
  catalog: LibraryCatalog,
  id: CollectionId,
  change: { readonly name?: string; readonly look?: CoverLook },
): void {
  const name = change.name === undefined ? null : playlistName(change.name)
  edit.editLibrary(store, catalog, (layout) =>
    edit.changePlaylist(layout, id, (playlist) => ({
      ...playlist,
      look: change.look ?? playlist.look,
      name: name ?? playlist.name,
    })),
  )
}
