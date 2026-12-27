import { useLocale } from '@piano/ui/lib'
import { usePlaylistName, type ShelvedPlaylist } from '@/entities/library'
import { entryTitles, useRepertoire, useSongsRepository } from '@/entities/piece'
import type { PlaylistShare } from '@/shared/api/groups'
import { playlistShareOf } from './playlist-share'

export function usePlaylistShare(): (playlist: ShelvedPlaylist) => PlaylistShare {
  const nameOf = usePlaylistName()
  const repertoire = useRepertoire()
  const songs = useSongsRepository()
  const locale = useLocale()
  return (playlist) =>
    playlistShareOf(
      playlist,
      nameOf(playlist),
      songs,
      (id) => {
        const entry = repertoire.entry(id)
        return entry && entry.kind !== 'listing' ? entry : undefined
      },
      (piece) => entryTitles(piece, locale).primary,
    )
}
