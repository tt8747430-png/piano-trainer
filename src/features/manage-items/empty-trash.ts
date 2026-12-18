import type { LibraryCatalog, LibraryStore } from '@/entities/library'
import type { PieceId, Songs } from '@/entities/piece'
import type { TakesStore } from '@/entities/take'
import { deleteSong } from './delete-song'
import * as edit from './model/layout-edits'

export interface Deleting {
  readonly library: LibraryStore
  readonly songs: Songs
  readonly takes: TakesStore
}

export function emptyTrash(
  { library, songs, takes }: Deleting,
  catalog: LibraryCatalog,
  ids?: readonly PieceId[],
): void {
  const trashed = library.getState().trash.map((entry) => entry.id)
  const gone = (ids ?? trashed).filter(
    (id) => trashed.includes(id) && songs.editing(id) !== undefined,
  )
  const goneIds = new Set<PieceId>(gone)
  edit.editLibrary(library, catalog, (layout) => edit.dropSongs(layout, gone))
  library.setState(({ favourites }) => ({
    favourites: favourites.filter((id) => !goneIds.has(id)),
  }))
  for (const id of gone) deleteSong(songs, takes, id)
}
