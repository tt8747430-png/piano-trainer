import type { LibraryCatalog, LibraryStore } from '@/entities/library'
import type { PieceId } from '@/entities/piece'
import * as edit from './model/layout-edits'

export function archiveSongs(
  store: LibraryStore,
  catalog: LibraryCatalog,
  ids: readonly PieceId[],
): PieceId[] {
  let archived: PieceId[] = []
  edit.editLibrary(store, catalog, (layout) => {
    archived = edit.placesOf(layout, ids).map((each) => each.id)
    return edit.archiveSongs(layout, archived, Date.now())
  })
  return archived
}

export function restoreSongs(
  store: LibraryStore,
  catalog: LibraryCatalog,
  ids: readonly PieceId[],
): void {
  edit.editLibrary(store, catalog, (layout) => edit.restoreSongs(layout, ids))
}
