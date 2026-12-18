import type { CollectionId, LibraryCatalog, LibraryStore } from '@/entities/library'
import * as edit from './model/layout-edits'

export function archiveFolder(
  store: LibraryStore,
  catalog: LibraryCatalog,
  id: CollectionId,
): void {
  edit.editLibrary(store, catalog, (layout) => edit.archiveFolder(layout, id, Date.now()))
}

export function restoreFolder(
  store: LibraryStore,
  catalog: LibraryCatalog,
  id: CollectionId,
  exact = false,
): void {
  edit.editLibrary(store, catalog, (layout) => edit.restoreFolder(layout, id, exact))
}
