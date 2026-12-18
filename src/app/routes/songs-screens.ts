import {
  arrangeLibrary,
  libraryCatalog,
  placeIn,
  type FolderId,
  type LibraryState,
} from '@/entities/library'
import { editableSongs, repertoire, shelfOf, type PiecesState, type Songs } from '@/entities/piece'
import { sectionIndex } from '@/pages/piece'

export { shelfOf } from '@/entities/piece'

export const entryIn = (songs: Songs, state: PiecesState, id: string) =>
  repertoire(songs, state.versions, editableSongs(songs)).entry(id)

export function sectionIn(
  songs: Songs,
  state: PiecesState,
  id: string,
  section: string,
  shelf: ReturnType<typeof shelfOf>,
): boolean {
  const piece = repertoire(songs, state.versions, editableSongs(songs)).piece(id)
  return (
    piece !== undefined && shelfOf(piece.kind) === shelf && sectionIndex(piece, section) !== null
  )
}
export function folderIn(songs: Songs, library: LibraryState, id: string): boolean {
  const { folders } = arrangeLibrary(
    library,
    libraryCatalog({ personalSongs: editableSongs(songs) }),
  )
  return folders.some((folder) => folder.id === id)
}
export function folderAbove(songs: Songs, library: LibraryState, id: string): FolderId | null {
  const { folders } = arrangeLibrary(
    library,
    libraryCatalog({ personalSongs: editableSongs(songs) }),
  )
  return folders.find((folder) => folder.id === id)?.parent ?? null
}
export function folderOf(songs: Songs, library: LibraryState, id: string): FolderId | null {
  const layout = arrangeLibrary(library, libraryCatalog({ personalSongs: editableSongs(songs) }))
  const place = placeIn(layout, id)
  return place && place !== 'archived' ? place.folder : null
}
export { PiecePage, SectionPage } from '@/pages/piece'
export { ArchivePage, FolderArchivedPage, TrashPage } from '@/pages/song-archive'
export { SharedSongPage } from '@/pages/shared-song'
export { FolderPage, SongsPage, AllSongsPage } from '@/pages/songs'
export { PublicSongPage } from '@/pages/public-library'
