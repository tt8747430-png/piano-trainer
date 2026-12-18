import type { LibraryCatalog, LibraryStore } from '@/entities/library'
import { isPersonalSongId, type PieceId } from '@/entities/piece'
import * as edit from './model/layout-edits'

export function trashSongs(
  store: LibraryStore,
  catalog: LibraryCatalog,
  ids: readonly PieceId[],
): PieceId[] {
  const personal = ids.filter(isPersonalSongId)
  edit.editLibrary(store, catalog, (layout) => edit.trashSongs(layout, personal, Date.now()))
  return personal
}
