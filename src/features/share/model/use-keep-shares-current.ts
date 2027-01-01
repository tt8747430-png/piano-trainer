import { useEffect } from 'react'
import { useLibraryLayout } from '@/entities/library'
import { sameValue } from '@/shared/lib'
import { useGroups } from '@/shared/lib/groups'
import { usePlaylistShare } from './use-playlist-share'
import type { GroupsData } from './use-groups-data'

const SETTLE_MS = 1500

export function useKeepSharesCurrent(data: GroupsData, onWritten: () => void): void {
  const port = useGroups()
  const layout = useLibraryLayout()
  const shareOf = usePlaylistShare()
  useEffect(() => {
    if (data.kind !== 'ready') return
    const mine = data.shared.filter((share) => share.mine)
    if (mine.length === 0) return
    const timer = setTimeout(() => {
      const writes = mine.flatMap((share) => {
        const playlist = layout.playlists.find((each) => each.id === share.playlistKey)
        if (!playlist) return []
        const now = shareOf(playlist)
        const same =
          now.name === share.name &&
          now.picture === share.picture &&
          now.paint === share.paint &&
          sameValue(now.songs, share.songs)
        return same ? [] : [port.share(share.groupId, now, share.canEdit)]
      })
      if (writes.length > 0) void Promise.all(writes).then(onWritten)
    }, SETTLE_MS)
    return () => clearTimeout(timer)
  }, [data, layout, shareOf, port, onWritten])
}
