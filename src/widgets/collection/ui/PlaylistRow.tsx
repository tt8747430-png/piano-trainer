import { barOf, useSettings } from '@/entities/settings'
import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import type { ShelvedPlaylist } from '@/entities/library'
import { useLongPress } from '@/shared/lib'
import { menuOf, OpensPageChevron, Row, swipeOf, type RowAction, ActionMenu } from '@piano/ui'
import { usePlaylistFace } from './use-playlist-face'
import type { PlaylistHolds } from './use-holds-line'

export function PlaylistRow({
  playlist,
  holds,
  actions,
  onSelect,
}: {
  playlist: ShelvedPlaylist
  holds: PlaylistHolds
  actions: readonly RowAction[]
  onSelect: () => void
}) {
  const { t } = useTranslation('common')
  const leading = useSettings((state) => barOf(state.bars, 'swipe.playlists.leading'))
  const trailing = useSettings((state) => barOf(state.bars, 'swipe.playlists.trailing'))
  const face = usePlaylistFace(playlist, holds)
  const press = useLongPress({ onLongPress: onSelect })
  return (
    <li className="min-w-0">
      <Row
        as="link"
        {...face}
        opens={false}
        trailing={<OpensPageChevron className="pointer-fine:hidden" />}
        render={<Link to="/songs/playlists/$playlistId" params={{ playlistId: playlist.id }} />}
        press={press}
        swipe={{ leading: swipeOf(actions, leading), trailing: swipeOf(actions, trailing) }}
        controls={
          <ActionMenu
            on="row"
            label={t('library.moreOf', { name: face.title })}
            actions={menuOf(actions)}
            className="pointer-coarse:hidden"
          />
        }
      />
    </li>
  )
}
