import { useTranslation } from 'react-i18next'
import type { ShelvedPlaylist } from '@/entities/library'
import { SongTable } from '@/widgets/collection'
import { useFirstRows } from '../model/use-first-rows'
import { songKey, type LibraryPage } from '../model/use-library-page'
import { LibraryBrowse } from './LibraryBrowse'
import { LibrarySelect } from './LibrarySelect'
import { SelectionBar } from './SelectionBar'
import { songRowActions } from './row-actions'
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
  const withPlaylists = !noPlaylists && view.playlists.length > 0
  const songs = (
    <>
      {view.songs.length > 0 ? (
        <SongTable
          label={t('table.songs')}
          entries={firstRows(view.songs)}
          actionsOf={(entry) => songRowActions(entry, page, t)}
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
      {select.on ? <SelectionBar page={page} playlist={playlist} /> : null}
    </>
  )
  return (
    <div className="flex flex-col gap-6">
      {withPlaylists && select.on ? (
        <LibrarySelect page={page} playlist={playlist} playlistsOnly>
          {songs}
        </LibrarySelect>
      ) : (
        <>
          {withPlaylists ? <LibraryBrowse page={page} playlistsOnly /> : null}
          {songs}
        </>
      )}
    </div>
  )
}
