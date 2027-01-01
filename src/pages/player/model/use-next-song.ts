import { useNavigate } from '@tanstack/react-router'
import { useLibraryLayout, usePlaylistName } from '@/entities/library'
import { entryTitles, useRepertoire, type PieceId } from '@/entities/piece'
import { useLocale } from '@piano/ui/lib'
import type { PlayerSearch } from './player-search'
import { nextInPlaylist } from './next-in-playlist'

export interface NextSong {
  readonly title: string
  readonly playlist: string
  readonly open: () => void
}

export function useNextSong(
  song: PieceId,
  { through, panel }: Pick<PlayerSearch, 'through' | 'panel'>,
): NextSong | null {
  const navigate = useNavigate()
  const layout = useLibraryLayout()
  const repertoire = useRepertoire()
  const playlistName = usePlaylistName()
  const locale = useLocale()
  const next = nextInPlaylist(layout, song)
  const entry = next && repertoire.entry(next.song)
  if (!entry) return null
  return {
    title: entryTitles(entry, locale).primary,
    playlist: playlistName(next.playlist),
    open: () =>
      void navigate({
        to: '/play/$pieceId',
        params: { pieceId: entry.id },
        search: { ...(through ? { through } : {}), ...(panel ? { panel } : {}) },
        replace: true,
      }),
  }
}
