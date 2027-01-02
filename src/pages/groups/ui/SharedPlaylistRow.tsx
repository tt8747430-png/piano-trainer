import { Row } from '@piano/ui'
import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { SharedPlaylistCover, useSharer, useShownEntries } from '@/features/share'
import type { SharedPlaylist } from '@/shared/api/groups'

export function SharedPlaylistRow({
  playlist,
  note,
}: {
  playlist: SharedPlaylist
  note: string | undefined
}) {
  const { t } = useTranslation('songs')
  const sharer = useSharer()
  const { length: count } = useShownEntries(playlist.songs)
  return (
    <Row
      as="link"
      lead={<SharedPlaylistCover playlist={playlist} size="row" />}
      title={playlist.name}
      detail={[t('playlist.songCount', { count }), sharer(playlist), ...(note ? [note] : [])].join(
        ' · ',
      )}
      render={<Link to="/songs/shared-playlists/$sharedId" params={{ sharedId: playlist.id }} />}
    />
  )
}
