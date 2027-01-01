import { Row } from '@piano/ui'
import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { SharedPlaylistCover } from '@/features/share'
import type { SharedPlaylist } from '@/shared/api/groups'
import { useSharer } from '../model/use-sharer'

export function SharedPlaylistRow({
  playlist,
  note,
}: {
  playlist: SharedPlaylist
  note: string | undefined
}) {
  const { t } = useTranslation('songs')
  const sharer = useSharer()
  return (
    <Row
      as="link"
      lead={<SharedPlaylistCover playlist={playlist} size="row" />}
      title={playlist.name}
      detail={[
        t('playlist.songCount', { count: playlist.songs.length }),
        sharer(playlist),
        ...(note ? [note] : []),
      ].join(' · ')}
      render={<Link to="/songs/shared-playlists/$sharedId" params={{ sharedId: playlist.id }} />}
    />
  )
}
