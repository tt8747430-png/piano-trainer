import { Link } from '@tanstack/react-router'
import { Search } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useSetSearch } from '@/shared/lib'
import { Button, Group, Row, StatusMessage } from '@piano/ui'
import { ItemPicture } from '@piano/ui/music'
import { usePlaylistName, type ShelvedPlaylist } from '@/entities/library'
import { useHoldsLine, type PlaylistHolds } from '@/widgets/collection'
import type { SongsHome } from '../model/explore-view'
import type { LibraryPage } from '../model/use-library-page'
import { LibraryBrowse } from './LibraryBrowse'
import { LibrarySelect } from './LibrarySelect'
import { SelectionBar } from './SelectionBar'
import { FRESH } from './songs-fresh'

function FoundPlaylist({ playlist, holds }: { playlist: ShelvedPlaylist; holds: PlaylistHolds }) {
  const nameOf = usePlaylistName()
  return (
    <Row
      as="link"
      size="place"
      title={nameOf(playlist)}
      detail={useHoldsLine(holds)}
      lead={<ItemPicture picture={{ kind: 'pages', paint: playlist.look.paint }} size="row" />}
      render={<Link to="/songs/playlists/$playlistId" params={{ playlistId: playlist.id }} />}
    />
  )
}

export function SongsFound({
  page,
  query,
  onClear,
}: {
  page: LibraryPage
  query: string
  onClear: () => void
}) {
  const { t } = useTranslation(['songs', 'common'])
  const show = useSetSearch<SongsHome>()
  const { playlists } = page.view
  const songs = page.view.groups.some((group) => group.entries.length > 0)
  return (
    <div className="flex flex-col gap-6">
      {!songs && playlists.length === 0 ? (
        <StatusMessage
          kind="no-match"
          title={t('found.none', { query })}
          description={t('found.noneLine')}
          action={
            <Button tone="outline" onClick={onClear} size="large">
              {t('common:clearSearch')}
            </Button>
          }
        />
      ) : null}
      {songs ? (
        <Group level="section" surface="bare" title={t('found.songs')}>
          {page.select.on ? (
            <LibrarySelect page={page} playlist={null}>
              <SelectionBar page={page} playlist={null} />
            </LibrarySelect>
          ) : (
            <LibraryBrowse page={page} noPlaylists />
          )}
        </Group>
      ) : null}
      {playlists.length > 0 ? (
        <Group level="section" surface="bare" title={t('playlist.list')}>
          <ul className="grid gap-3 lg:grid-cols-3">
            {playlists.map(({ playlist, ...holds }) => (
              <li key={playlist.id} className="card min-w-0">
                <FoundPlaylist playlist={playlist} holds={holds} />
              </li>
            ))}
          </ul>
        </Group>
      ) : null}
      <Group level="section" surface="bare" title={t('found.inExplore')}>
        <Group className="lg:w-[calc((100%-1.5rem)/3)]">
          <Row
            opens
            icon={Search}
            title={t('found.searchExplore', { query })}
            onClick={() => show({ ...FRESH, view: 'explore', q: query })}
          />
        </Group>
      </Group>
    </div>
  )
}
