import type { LibraryCatalog, LibraryStore } from '@/entities/library'
import type { PieceId } from '@/entities/piece'
import { deleteSong, type SongStores } from './delete-song'
import * as edit from './model/layout-edits'

export interface Deleting extends SongStores {
  readonly library: LibraryStore
}

export function emptyTrash(
  { library, ...stores }: Deleting,
  catalog: LibraryCatalog,
  ids?: readonly PieceId[],
): void {
  const trashed = library.getState().trash.map((entry) => entry.id)
  const gone = (ids ?? trashed).filter(
    (id) => trashed.includes(id) && stores.songs.editing(id) !== undefined,
  )
  const goneIds = new Set<PieceId>(gone)
  edit.editLibrary(library, catalog, (layout) => edit.dropSongs(layout, gone))
  library.setState(({ favourites }) => ({
    favourites: favourites.filter((id) => !goneIds.has(id)),
  }))
  for (const id of gone) deleteSong(stores, id)
}
