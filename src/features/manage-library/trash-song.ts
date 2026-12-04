import type { LibraryCatalog, LibraryStore } from '@/entities/library'
import { isOwnSongId, type PieceId } from '@/entities/piece'
import * as edit from './model/layout-edits'

export function trashSongs(
  store: LibraryStore,
  catalog: LibraryCatalog,
  ids: readonly PieceId[],
): PieceId[] {
  const own = ids.filter(isOwnSongId)
  edit.editLibrary(store, catalog, (layout) => edit.trashSongs(layout, own, Date.now()))
  return own
}
