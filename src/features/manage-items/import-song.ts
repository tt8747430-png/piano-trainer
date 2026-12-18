import { libraryCatalog, type FolderId, type LibraryStore } from '@/entities/library'
import type { PersonalSongId, PiecesStore, SharedSong } from '@/entities/piece'
import { addSong } from './add-song'
import { moveTo } from './move-to'

export function importSong(
  pieces: PiecesStore,
  library: LibraryStore,
  song: SharedSong,
  folder: FolderId | null,
): PersonalSongId {
  const id = addSong(pieces, song)
  if (folder)
    moveTo(
      library,
      libraryCatalog({ personalSongs: pieces.getState().songs }),
      { songs: [id], folders: [] },
      folder,
    )
  return id
}
