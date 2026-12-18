import type { CollectionId, LibraryCatalog, LibraryStore } from '@/entities/library'
import type { PieceId } from '@/entities/piece'
import * as edit from './model/layout-edits'

export function orderFolders(
  store: LibraryStore,
  catalog: LibraryCatalog,
  order: readonly CollectionId[],
): void {
  edit.editLibrary(store, catalog, (layout) => edit.orderFolders(layout, order))
}

export function orderSongs(
  store: LibraryStore,
  catalog: LibraryCatalog,
  folder: CollectionId | null,
  order: readonly PieceId[],
): void {
  edit.editLibrary(store, catalog, (layout) => edit.orderSongs(layout, folder, order))
}
