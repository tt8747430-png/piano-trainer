import { libraryCatalog, type FolderId, type LibraryStore } from '@/entities/library'
import type { OwnSongId, PiecesStore, SharedSong } from '@/entities/piece'
import { addSong } from '@/features/edit-piece'
import { moveTo } from '@/features/manage-library'

export function importSong(
  pieces: PiecesStore,
  library: LibraryStore,
  song: SharedSong,
  folder: FolderId | null,
): OwnSongId {
  const id = addSong(pieces, song)
  if (folder)
    moveTo(
      library,
      libraryCatalog({ ownSongs: pieces.getState().songs }),
      { songs: [id], folders: [] },
      folder,
    )
  return id
}
