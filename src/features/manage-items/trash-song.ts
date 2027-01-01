import type { LibraryCatalog, LibraryStore } from '@/entities/library'
import type { PieceId } from '@/entities/piece'
import * as edit from './model/layout-edits'
import { changeShelf, type ShelfChange } from './model/shelf-change'

interface SongsTrashed extends Pick<ShelfChange, 'undo' | 'changes'> {
  readonly trashed: readonly PieceId[]
}

export function trashSongs(
  store: LibraryStore,
  catalog: LibraryCatalog,
  ids: readonly PieceId[],
): SongsTrashed {
  const personal = new Set(catalog.keptSongs)
  const trashed = ids.filter((id) => personal.has(id))
  const { undo, changes } = changeShelf(store, () =>
    edit.editLibrary(store, catalog, (layout) => edit.trashSongs(layout, trashed, Date.now())),
  )
  return { trashed, undo, changes }
}
