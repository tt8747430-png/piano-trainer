import { pathTo, up, useLeaveDeleted } from '@/shared/lib'

export function useLeavePlaylist() {
  const leave = useLeaveDeleted()
  return (playlistId: string, above: string | null) =>
    leave(
      [pathTo('/songs/playlists/$playlistId', { playlistId })],
      above
        ? up({ to: '/songs/playlists/$playlistId', params: { playlistId: above } })
        : up({ to: '/songs' }),
    )
}
