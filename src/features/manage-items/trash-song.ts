import type { LibraryCatalog, LibraryStore } from '@/entities/library'
import type { PieceId } from '@/entities/piece'
import * as edit from './model/layout-edits'

export function trashSongs(
  store: LibraryStore,
  catalog: LibraryCatalog,
  ids: readonly PieceId[],
): PieceId[] {
  const personal = new Set(catalog.personalSongs)
  const trashed = ids.filter((id) => personal.has(id))
  edit.editLibrary(store, catalog, (layout) => edit.trashSongs(layout, trashed, Date.now()))
  return trashed
}
