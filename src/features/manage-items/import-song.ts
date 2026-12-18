import { libraryCatalog, type FolderId, type LibraryStore } from '@/entities/library'
import { editableSongs, type SharedSong, type Songs } from '@/entities/piece'
import { moveTo } from './move-to'

export function importSong(
  songs: Songs,
  library: LibraryStore,
  song: SharedSong,
  folder: FolderId | null,
): string | null {
  const id = songs.making?.add(song)
  if (id === undefined) return null
  if (folder)
    moveTo(
      library,
      libraryCatalog({ personalSongs: editableSongs(songs) }),
      { songs: [id], folders: [] },
      folder,
    )
  return id
}
