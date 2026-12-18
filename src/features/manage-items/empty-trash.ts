import type { LibraryCatalog, LibraryStore } from '@/entities/library'
import {
  isPersonalSongId,
  type PersonalSongId,
  type PieceId,
  type PiecesStore,
} from '@/entities/piece'
import type { TakesStore } from '@/entities/take'
import { deleteSong } from './delete-song'
import * as edit from './model/layout-edits'

export interface DeletingStores {
  readonly library: LibraryStore
  readonly pieces: PiecesStore
  readonly takes: TakesStore
}

export function emptyTrash(
  { library, pieces, takes }: DeletingStores,
  catalog: LibraryCatalog,
  ids?: readonly PieceId[],
): void {
  const trashed = library.getState().trash.map((entry) => entry.id)
  const gone = (ids ?? trashed).filter(
    (id): id is PersonalSongId => trashed.includes(id) && isPersonalSongId(id),
  )
  const goneIds = new Set<PieceId>(gone)
  edit.editLibrary(library, catalog, (layout) => edit.dropSongs(layout, gone))
  library.setState(({ favourites }) => ({
    favourites: favourites.filter((id) => !goneIds.has(id)),
  }))
  for (const id of gone) deleteSong(pieces, takes, id)
}
