import type { CollectionId, LibraryCatalog, LibraryStore } from '@/entities/library'
import type { PieceId } from '@/entities/piece'
import * as edit from './model/layout-edits'

export interface Moving {
  readonly songs: readonly PieceId[]
  readonly playlists: readonly CollectionId[]
}

export interface Moves {
  readonly songs: readonly edit.Moved[]
  readonly playlists: readonly edit.PlaylistMoved[]
}

export function moveTo(
  store: LibraryStore,
  catalog: LibraryCatalog,
  { songs, playlists }: Moving,
  to: CollectionId | null,
): Moves {
  let moves: Moves = { songs: [], playlists: [] }
  edit.editLibrary(store, catalog, (layout) => {
    moves = {
      songs: edit.placesOf(layout, songs).filter((each) => each.from.playlist !== to),
      playlists: edit.playlistPlacesOf(layout, playlists, to),
    }
    const withPlaylists = edit.movePlaylists(
      layout,
      moves.playlists.map((each) => each.id),
      to,
    )
    return edit.moveSongs(
      withPlaylists,
      moves.songs.map((each) => each.id),
      to,
    )
  })
  return moves
}

export function undoMove(store: LibraryStore, catalog: LibraryCatalog, moves: Moves): void {
  edit.editLibrary(store, catalog, (layout) =>
    edit.putBack(edit.putPlaylistsBack(layout, moves.playlists), moves.songs),
  )
}
