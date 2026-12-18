import type { CollectionId, LibraryCatalog, LibraryStore } from '@/entities/library'
import * as edit from './model/layout-edits'

export function deleteFolder(store: LibraryStore, catalog: LibraryCatalog, id: CollectionId): void {
  edit.editLibrary(store, catalog, (layout) => edit.dropFolder(layout, id, catalog, Date.now()))
}
