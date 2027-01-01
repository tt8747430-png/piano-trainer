import { useCallback, useEffect, useEffectEvent, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useLibraryLayout } from '@/entities/library'
import { useBackOnline } from '@/shared/lib'
import { useGroups } from '@/shared/lib/groups'
import { say } from '@piano/ui'
import { createShareSender, sharesBehind } from './share-writes'
import type { GroupsData } from './use-groups-data'
import { usePlaylistShare } from './use-playlist-share'

const SETTLE_MS = 1500

export function useKeepSharesCurrent(data: GroupsData, reload: () => void): void {
  const { t } = useTranslation('songs')
  const port = useGroups()
  const layout = useLibraryLayout()
  const shareOf = usePlaylistShare()
  const send = useMemo(() => createShareSender((...share) => port.share(...share)), [port])
  const [offline, setOffline] = useState(false)
  const keep = useEffectEvent(async () => {
    if (data.kind !== 'ready') return
    const behind = sharesBehind(data.shared, (key) => {
      const playlist = layout.playlists.find((each) => each.id === key)
      return playlist && shareOf(playlist)
    })
    if (behind.length === 0) return
    const outcome = await send(behind)
    setOffline(outcome.offline)
    for (const name of outcome.refused) say(t('groups.notUpdated', { name }))
    if (outcome.sent) reload()
  })
  useEffect(() => {
    if (data.kind !== 'ready' || !data.shared.some((share) => share.mine)) return
    const timer = setTimeout(() => void keep(), SETTLE_MS)
    return () => clearTimeout(timer)
  }, [data, layout, shareOf, send])
  const sendAgain = useCallback(() => {
    setOffline(false)
    reload()
  }, [reload])
  useBackOnline(offline, sendAgain)
}
