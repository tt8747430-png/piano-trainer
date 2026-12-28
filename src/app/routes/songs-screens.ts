import {
  arrangeLibrary,
  libraryCatalog,
  placeIn,
  type CollectionId,
  type LibraryState,
} from '@/entities/library'
import { editableSongs, repertoire, shelfOf, type PiecesState, type Songs } from '@/entities/piece'
import { sectionIndex } from '@/pages/piece'

export { shelfOf } from '@/entities/piece'

export const entryIn = (songs: Songs, state: PiecesState, id: string) =>
  repertoire(songs, state.versions).entry(id)

export function sectionIn(
  songs: Songs,
  state: PiecesState,
  id: string,
  section: string,
  shelf: ReturnType<typeof shelfOf>,
): boolean {
  const piece = repertoire(songs, state.versions).piece(id)
  return (
    piece !== undefined && shelfOf(piece.kind) === shelf && sectionIndex(piece, section) !== null
  )
}
export function playlistIn(songs: Songs, library: LibraryState, id: string): boolean {
  const { playlists } = arrangeLibrary(library, libraryCatalog(editableSongs(songs)))
  return playlists.some((playlist) => playlist.id === id)
}
export function playlistAbove(
  songs: Songs,
  library: LibraryState,
  id: string,
): CollectionId | null {
  const { playlists } = arrangeLibrary(library, libraryCatalog(editableSongs(songs)))
  return playlists.find((playlist) => playlist.id === id)?.parent ?? null
}
export function playlistOf(songs: Songs, library: LibraryState, id: string): CollectionId | null {
  const layout = arrangeLibrary(library, libraryCatalog(editableSongs(songs)))
  const place = placeIn(layout, id)
  return place && place !== 'archived' ? place.playlist : null
}
export { PiecePage, SectionPage } from '@/pages/piece'
export { ArchivePage, PlaylistArchivedPage, TrashPage } from '@/pages/song-archive'
export { SharedSongPage } from '@/pages/shared-song'
export { PlaylistPage, SongsPage, AllSongsPage } from '@/pages/songs'
export { PublicSongPage } from '@/pages/public-library'
export { readyCovers } from '@/entities/piece'
