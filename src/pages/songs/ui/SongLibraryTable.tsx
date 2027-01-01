import { useTranslation } from 'react-i18next'
import type { ShelvedPlaylist } from '@/entities/library'
import { SongTable } from '@/widgets/collection'
import { useFirstRows } from '../model/use-first-rows'
import { songKey, type LibraryPage } from '../model/use-library-page'
import { LibraryBrowse } from './LibraryBrowse'
import { LibrarySelect } from './LibrarySelect'
import { songActions } from './row-actions'
import { SongSort } from './SongSort'

export function SongLibraryTable({
  page,
  playlist = null,
  noPlaylists,
}: {
  page: LibraryPage
  playlist?: ShelvedPlaylist | null
  noPlaylists: boolean
}) {
  const { t } = useTranslation(['songs', 'common'])
  const { view, select } = page
  const firstRows = useFirstRows()
  return (
    <div className="flex flex-col gap-6">
      {noPlaylists || view.playlists.length === 0 ? null : select.on ? (
        <LibrarySelect page={page} playlist={playlist} playlistsOnly />
      ) : (
        <LibraryBrowse page={page} morePlaylists={null} playlistsOnly />
      )}
      {view.songs.length > 0 ? (
        <SongTable
          label={t('table.songs')}
          entries={firstRows(view.songs)}
          actionsOf={(entry) => songActions(entry, page, t)}
          select={
            select.on
              ? {
                  chosen: (id) => select.chosen.has(songKey(id)),
                  choose: (ids, on) => select.choose(ids.map(songKey), on),
                }
              : undefined
          }
          sorting={{
            sort: page.sort,
            direction: page.direction,
            onSort: page.setSort,
            onDirection: page.setDirection,
            menu: <SongSort page={page} />,
          }}
        />
      ) : null}
    </div>
  )
}
