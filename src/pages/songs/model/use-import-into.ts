import { useLibraryStoreApi, type FolderId } from '@/entities/library'
import { usePiecesStoreApi } from '@/entities/piece'
import { useSongImport } from '@/features/files'
import { importSong } from '@/features/manage-items'

export function useImportInto(folder: FolderId | null) {
  const pieces = usePiecesStoreApi()
  const library = useLibraryStoreApi()
  return useSongImport((song) => importSong(pieces, library, song, folder))
}
