import {
  arrangeLibrary,
  libraryCatalog,
  placeIn,
  type FolderId,
  type LibraryState,
} from '@/entities/library'
import { repertoire, shelfOf, type PiecesState } from '@/entities/piece'
import { sectionIndex } from '@/pages/piece'

export { shelfOf } from '@/entities/piece'

export const entryIn = (state: PiecesState, id: string) => repertoire(state).entry(id)

export function sectionIn(
  state: PiecesState,
  id: string,
  section: string,
  shelf: ReturnType<typeof shelfOf>,
): boolean {
  const piece = repertoire(state).piece(id)
  return (
    piece !== undefined && shelfOf(piece.kind) === shelf && sectionIndex(piece, section) !== null
  )
}
export function folderIn(pieces: PiecesState, library: LibraryState, id: string): boolean {
  const { folders } = arrangeLibrary(library, libraryCatalog({ personalSongs: pieces.songs }))
  return folders.some((folder) => folder.id === id)
}
export function folderAbove(
  pieces: PiecesState,
  library: LibraryState,
  id: string,
): FolderId | null {
  const { folders } = arrangeLibrary(library, libraryCatalog({ personalSongs: pieces.songs }))
  return folders.find((folder) => folder.id === id)?.parent ?? null
}
export function folderOf(pieces: PiecesState, library: LibraryState, id: string): FolderId | null {
  const layout = arrangeLibrary(library, libraryCatalog({ personalSongs: pieces.songs }))
  const place = placeIn(layout, id)
  return place && place !== 'archived' ? place.folder : null
}
export { PiecePage, SectionPage } from '@/pages/piece'
export { ArchivePage, FolderArchivedPage, TrashPage } from '@/pages/song-archive'
export { SharedSongPage } from '@/pages/shared-song'
export { FolderPage, SongsPage, AllSongsPage } from '@/pages/songs'
export { PublicSongPage } from '@/pages/public-library'
