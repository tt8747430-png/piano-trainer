import type { CollectionId, LibraryCatalog, LibraryStore } from '@/entities/library'
import * as edit from './model/layout-edits'

export function deletePlaylist(
  store: LibraryStore,
  catalog: LibraryCatalog,
  id: CollectionId,
): void {
  edit.editLibrary(store, catalog, (layout) => edit.dropPlaylist(layout, id, catalog, Date.now()))
}
