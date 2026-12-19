import type { CollectionId, LibraryCatalog, LibraryStore } from '@/entities/library'
import * as edit from './model/layout-edits'

export function archivePlaylist(
  store: LibraryStore,
  catalog: LibraryCatalog,
  id: CollectionId,
): void {
  edit.editLibrary(store, catalog, (layout) => edit.archivePlaylist(layout, id, Date.now()))
}

export function restorePlaylist(
  store: LibraryStore,
  catalog: LibraryCatalog,
  id: CollectionId,
  exact = false,
): void {
  edit.editLibrary(store, catalog, (layout) => edit.restorePlaylist(layout, id, exact))
}
