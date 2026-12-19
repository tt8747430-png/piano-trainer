import { useLibraryStoreApi, type CollectionId } from '@/entities/library'
import { useSongsRepository } from '@/entities/piece'
import { useSongImport } from '@/features/files'
import { importSong } from '@/features/manage-items'

export function useImportInto(playlist: CollectionId | null) {
  const songs = useSongsRepository()
  const library = useLibraryStoreApi()
  return useSongImport((song) => importSong(songs, library, song, playlist))
}
