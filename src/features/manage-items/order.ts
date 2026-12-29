import type { CollectionId, LibraryCatalog, LibraryStore } from '@/entities/library'
import * as edit from './model/layout-edits'

export function orderPlaylists(
  store: LibraryStore,
  catalog: LibraryCatalog,
  order: readonly CollectionId[],
): void {
  edit.editLibrary(store, catalog, (layout) => edit.orderPlaylists(layout, order))
}
