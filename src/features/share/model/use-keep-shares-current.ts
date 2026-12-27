import { useEffect } from 'react'
import { usePlaylistName, useLibraryLayout } from '@/entities/library'
import { entryTitles, useRepertoire, useSongsRepository } from '@/entities/piece'
import { useLocale } from '@/shared/i18n'
import { sameValue } from '@/shared/lib'
import { useGroups } from '@/shared/lib/groups'
import { playlistShareOf } from './playlist-share'
import type { GroupsData } from './use-groups-data'

const SETTLE_MS = 1500

export function useKeepSharesCurrent(data: GroupsData, onWritten: () => void): void {
  const port = useGroups()
  const layout = useLibraryLayout()
  const repertoire = useRepertoire()
  const songs = useSongsRepository()
  const nameOf = usePlaylistName()
  const locale = useLocale()
  useEffect(() => {
    if (data.kind !== 'ready') return
    const mine = data.shared.filter((share) => share.mine)
    if (mine.length === 0) return
    const timer = setTimeout(() => {
      const writes = mine.flatMap((share) => {
        const playlist = layout.playlists.find((each) => each.id === share.playlistKey)
        if (!playlist) return []
        const now = playlistShareOf(
          playlist,
          nameOf(playlist),
          songs,
          (id) => {
            const entry = repertoire.entry(id)
            return entry && entry.kind !== 'listing' ? entry : undefined
          },
          (piece) => entryTitles(piece, locale).primary,
        )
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
  }, [data, layout, repertoire, songs, nameOf, locale, port, onWritten])
}
