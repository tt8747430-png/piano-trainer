import { useParams, useSearch } from '@tanstack/react-router'
import { useLibraryLayout } from '@/entities/library'
import { PlaylistMissing } from '@/features/manage-items'
import { LibraryScreen } from './LibraryScreen'

export function PlaylistPage() {
  const { playlistId } = useParams({ from: '/shell/songs/playlists/$playlistId' })
  const search = useSearch({ from: '/shell/songs/playlists/$playlistId' })
  const playlist = useLibraryLayout().playlists.find((each) => each.id === playlistId)
  if (!playlist) return <PlaylistMissing />
  return (
    <LibraryScreen key={playlist.id} playlist={playlist} filter={search} inEdit={search.edit} />
  )
}
