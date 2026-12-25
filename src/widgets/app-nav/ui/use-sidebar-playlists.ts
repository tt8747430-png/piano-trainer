import { useLibraryLayout, usePlaylistName, type ShelvedPlaylist } from '@/entities/library'
import { useFold } from '@/features/preferences'
import { useGroupsData } from '@/features/share'
import { isOneOf } from '@/shared/lib'
import { COVER_PAINTS, PAINT, type Fold } from '@/shared/ui'
import { useSongsPlace } from './use-songs-place'

const isCoverPaint = isOneOf(COVER_PAINTS)

export interface SidebarPlaylist {
  readonly kind: 'playlist' | 'shared'
  readonly id: string
  readonly name: string
  readonly swatch: string
  readonly current: boolean
}

export interface SidebarPlaylists {
  readonly fold: Fold
  readonly favourites: boolean
  readonly rows: readonly SidebarPlaylist[]
  readonly holdsCurrent: boolean
}

function topOf(playlists: readonly ShelvedPlaylist[], id: string): string {
  const playlist = playlists.find((each) => each.id === id)
  return playlist?.parent ? topOf(playlists, playlist.parent) : id
}

export function useSidebarPlaylists(): SidebarPlaylists {
  const here = useSongsPlace()
  const { playlists } = useLibraryLayout()
  const nameOf = usePlaylistName()
  const { data } = useGroupsData()
  const fold = useFold('sidebar.playlists')
  const favourites = here.kind === 'favourites'
  const top = here.kind === 'playlist' ? topOf(playlists, here.id) : null
  const shared = data.kind === 'ready' ? data.shared.filter((playlist) => !playlist.mine) : []
  const rows: readonly SidebarPlaylist[] = [
    ...playlists
      .filter((playlist) => playlist.parent === null)
      .map((playlist) => ({
        kind: 'playlist' as const,
        id: playlist.id,
        name: nameOf(playlist),
        swatch: PAINT[playlist.look.paint].mark,
        current: playlist.id === top,
      })),
    ...shared.map((playlist) => ({
      kind: 'shared' as const,
      id: playlist.id,
      name: playlist.name,
      swatch: PAINT[isCoverPaint(playlist.paint) ? playlist.paint : 'grass'].mark,
      current: here.kind === 'shared' && here.id === playlist.id,
    })),
  ]
  return {
    fold,
    favourites,
    rows,
    holdsCurrent: fold.open && (favourites || rows.some((row) => row.current)),
  }
}
