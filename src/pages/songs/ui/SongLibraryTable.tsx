import { useTranslation } from 'react-i18next'
import { LIBRARY_SORTS, type ShelvedPlaylist } from '@/entities/library'
import { SortMenu } from '@piano/ui'
import { SongTable } from '@/widgets/collection'
import { useFirstRows } from '../model/use-first-rows'
import { songKey, type LibraryPage } from '../model/use-library-page'
import { LibraryBrowse } from './LibraryBrowse'
import { LibrarySelect } from './LibrarySelect'
import { songActions } from './row-actions'
import { sortWays } from './sort-ways'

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
  const songs = view.groups.flatMap((group) => group.entries)
  return (
    <div className="flex flex-col gap-6">
      {noPlaylists || view.playlists.length === 0 ? null : select.on ? (
        <LibrarySelect page={page} playlist={playlist} playlistsOnly />
      ) : (
        <LibraryBrowse page={page} morePlaylists={null} playlistsOnly />
      )}
      {songs.length > 0 ? (
        <SongTable
          label={t('table.songs')}
          entries={firstRows(songs)}
          actionsOf={(entry) => songActions(entry, page, t)}
          select={
            select.on
              ? {
                  chosen: (id) => select.chosen.has(songKey(id)),
                  toggle: (id) => select.toggle(songKey(id)),
                }
              : undefined
          }
          sorting={{
            sort: page.sort,
            direction: page.direction,
            onSort: page.setSort,
            onDirection: page.setDirection,
            menu: (
              <SortMenu
                look="icon"
                label={t('sort.label')}
                sort={page.sort}
                sorts={LIBRARY_SORTS.map((value) => ({ value, label: t(`sort.${value}`) }))}
                onSort={page.setSort}
                ways={{
                  way: page.direction,
                  options: sortWays(page.sort).map(({ value, name }) => ({
                    value,
                    label: t(`sort.${name}`),
                  })),
                  onWay: page.setDirection,
                }}
              />
            ),
          }}
        />
      ) : null}
    </div>
  )
}
