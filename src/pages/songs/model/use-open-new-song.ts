import { useNavigate } from '@tanstack/react-router'
import { libraryCatalog, useLibraryStoreApi, type CollectionId } from '@/entities/library'
import { editableSongs, useSongsRepository } from '@/entities/piece'
import { makeSong } from '@/features/edit-score'
import { moveTo } from '@/features/manage-items'

type NewSong = Parameters<typeof makeSong>[1]

export function useOpenNewSong(
  playlist: CollectionId | null,
): (song: NewSong, record: boolean) => void {
  const songs = useSongsRepository()
  const library = useLibraryStoreApi()
  const navigate = useNavigate()
  return (song, record) => {
    const id = songs.making && makeSong(songs.making, song)
    if (!id) return
    if (playlist)
      moveTo(
        library,
        libraryCatalog(editableSongs(songs)),
        { songs: [id], playlists: [] },
        playlist,
      )
    void navigate({ to: '/edit/$pieceId', params: { pieceId: id }, search: { record } })
  }
}
