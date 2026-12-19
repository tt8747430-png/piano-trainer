import { libraryCatalog, type CollectionId, type LibraryStore } from '@/entities/library'
import { editableSongs, type SharedSong, type Songs } from '@/entities/piece'
import { moveTo } from './move-to'

export function importSong(
  songs: Songs,
  library: LibraryStore,
  song: SharedSong,
  playlist: CollectionId | null,
): string | null {
  const id = songs.making?.add(song)
  if (id === undefined) return null
  if (playlist)
    moveTo(library, libraryCatalog(editableSongs(songs)), { songs: [id], playlists: [] }, playlist)
  return id
}
