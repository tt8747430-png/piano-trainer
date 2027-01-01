import type { CollectionId, LibraryCatalog, LibraryStore } from '@/entities/library'
import type { PieceId } from '@/entities/piece'
import * as edit from './model/layout-edits'
import { setSort } from './set-sort'

export function orderPlaylists(
  store: LibraryStore,
  catalog: LibraryCatalog,
  order: readonly CollectionId[],
): void {
  edit.editLibrary(store, catalog, (layout) => edit.orderPlaylists(layout, order))
}

export function orderSongs(
  store: LibraryStore,
  catalog: LibraryCatalog,
  playlist: CollectionId,
  order: readonly PieceId[],
): void {
  edit.editLibrary(store, catalog, (layout) => edit.orderSongs(layout, playlist, order))
  setSort(store, 'playlist')
}
