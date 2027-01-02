import { useLocale } from '@piano/ui/lib'
import { usePlaylistName, useWholeLibrary, type ShelvedPlaylist } from '@/entities/library'
import { entryTitles, useRepertoire, useSongsRepository } from '@/entities/piece'
import { playlistShareOf, type PlaylistNow } from './playlist-share'

export function usePlaylistShare(): (playlist: ShelvedPlaylist) => PlaylistNow {
  const nameOf = usePlaylistName()
  const repertoire = useRepertoire()
  const songs = useSongsRepository()
  const locale = useLocale()
  const { playlists } = useWholeLibrary()
  return (playlist) =>
    playlistShareOf(
      playlists.find((each) => each.id === playlist.id) ?? playlist,
      nameOf(playlist),
      songs,
      (id) => {
        const entry = repertoire.entry(id)
        return entry && entry.kind !== 'listing' ? entry : undefined
      },
      (piece) => entryTitles(piece, locale).primary,
    )
}
