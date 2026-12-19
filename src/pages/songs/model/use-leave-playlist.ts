import { useNavigate } from '@tanstack/react-router'
import { pathTo, useForgetScreens } from '@/shared/lib'

export function useLeavePlaylist() {
  const navigate = useNavigate()
  const forget = useForgetScreens()
  return (playlistId: string, above: { readonly id: string } | undefined) => {
    forget(pathTo('/songs/playlists/$playlistId', { playlistId }))
    return above
      ? navigate({
          to: '/songs/playlists/$playlistId',
          params: { playlistId: above.id },
          replace: true,
        })
      : navigate({ to: '/songs', replace: true })
  }
}
