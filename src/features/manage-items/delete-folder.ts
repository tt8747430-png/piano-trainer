import type { FolderId, LibraryCatalog, LibraryStore } from '@/entities/library'
import * as edit from './model/layout-edits'

export function deleteFolder(store: LibraryStore, catalog: LibraryCatalog, id: FolderId): void {
  edit.editLibrary(store, catalog, (layout) => edit.dropFolder(layout, id, catalog, Date.now()))
}
