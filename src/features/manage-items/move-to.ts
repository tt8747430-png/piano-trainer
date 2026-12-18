import type { CollectionId, LibraryCatalog, LibraryStore } from '@/entities/library'
import type { PieceId } from '@/entities/piece'
import * as edit from './model/layout-edits'

export interface Moving {
  readonly songs: readonly PieceId[]
  readonly folders: readonly CollectionId[]
}

export interface Moves {
  readonly songs: readonly edit.Moved[]
  readonly folders: readonly edit.FolderMoved[]
}

export function moveTo(
  store: LibraryStore,
  catalog: LibraryCatalog,
  { songs, folders }: Moving,
  to: CollectionId | null,
): Moves {
  let moves: Moves = { songs: [], folders: [] }
  edit.editLibrary(store, catalog, (layout) => {
    moves = {
      songs: edit.placesOf(layout, songs).filter((each) => each.from.folder !== to),
      folders: edit.folderPlacesOf(layout, folders, to),
    }
    const withFolders = edit.moveFolders(
      layout,
      moves.folders.map((each) => each.id),
      to,
    )
    return edit.moveSongs(
      withFolders,
      moves.songs.map((each) => each.id),
      to,
    )
  })
  return moves
}

export function undoMove(store: LibraryStore, catalog: LibraryCatalog, moves: Moves): void {
  edit.editLibrary(store, catalog, (layout) =>
    edit.putBack(edit.putFoldersBack(layout, moves.folders), moves.songs),
  )
}
