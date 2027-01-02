import { useTranslation } from 'react-i18next'
import { usePlaylistName } from '@/entities/library'
import { PlaylistRow, SongRow } from '@/widgets/collection'
import { useFirstRows } from '../model/use-first-rows'
import { playlistKey, songKey, type LibraryPage } from '../model/use-library-page'
import { playlistActions, songRowActions } from './row-actions'
import { Group } from '@piano/ui'

export function LibraryBrowse({
  page,
  noPlaylists = false,
  playlistsOnly = false,
}: {
  page: LibraryPage
  noPlaylists?: boolean
  playlistsOnly?: boolean
}) {
  const { t } = useTranslation(['songs', 'common'])
  const nameOf = usePlaylistName()
  const { view } = page
  const firstRows = useFirstRows()
  return (
    <div className="flex flex-col gap-6">
      {noPlaylists || view.playlists.length === 0 ? null : (
        <section aria-label={t('playlist.list')}>
          <Group list>
            {view.playlists.map(({ playlist, ...holds }) => (
              <PlaylistRow
                key={playlist.id}
                playlist={playlist}
                holds={holds}
                actions={playlistActions(playlist, nameOf(playlist), page, t)}
                onSelect={() => page.select.start(playlistKey(playlist.id))}
              />
            ))}
          </Group>
        </section>
      )}
      {playlistsOnly || view.songs.length === 0 ? null : (
        <Group level="section" surface="bare" label={t('title')}>
          <Group list>
            {firstRows(view.songs).map((entry) => (
              <SongRow
                key={entry.id}
                entry={entry}
                place={page.placeOf(entry.id)}
                actions={songRowActions(entry, page, t)}
                onSelect={() => page.select.start(songKey(entry.id))}
              />
            ))}
          </Group>
        </Group>
      )}
    </div>
  )
}
