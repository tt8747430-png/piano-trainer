import type { LibraryCatalog, LibraryStore } from '@/entities/library'
import type { PieceId } from '@/entities/piece'
import * as edit from './model/layout-edits'

export function restoreTrashed(
  store: LibraryStore,
  catalog: LibraryCatalog,
  ids: readonly PieceId[],
): void {
  edit.editLibrary(store, catalog, (layout) => edit.untrashSongs(layout, ids))
}
