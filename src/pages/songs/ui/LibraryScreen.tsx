import { Link, useNavigate } from '@tanstack/react-router'
import { Archive } from 'lucide-react'
import { useDeferredValue, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { CountSort, Group, Row } from '@piano/ui'
import {
  playlistArchive,
  LIBRARY_SORTS,
  useCollections,
  usePlaylistName,
  usePermissions,
  type ShelvedPlaylist,
} from '@/entities/library'
import { PlaylistEditPanel, type PlaylistEdit } from '@/features/manage-items'
import { useGroupsData, useKeepSharesCurrent } from '@/features/share'
import { useSongDrop } from '@/features/files'
import { useImportInto } from '../model/use-import-into'
import { cn, useMediaQuery, LAPTOP } from '@piano/ui/lib'
import { useSetSearch } from '@/shared/lib'
import { PLACE_COLUMN } from '@/widgets/collection'
import { type PlaylistSearch, type SongsFilter } from '../model/songs-filter'
import { useLibraryPage, type usePending } from '../model/use-library-page'
import { LibraryBrowse } from './LibraryBrowse'
import { LibraryDialogs } from './LibraryDialogs'
import { LibraryEmpty } from './LibraryEmpty'
import { LibraryHeader } from './LibraryHeader'
import { LibrarySearch } from './LibrarySearch'
import { LibrarySelect } from './LibrarySelect'
import { LibraryTable } from './LibraryTable'
import { NewActions } from './NewActions'
import { PlaylistShelf } from './PlaylistShelf'
import { SelectAll } from './SelectAll'
import { SelectionBar } from './SelectionBar'
import { sortWays } from './sort-ways'

export function LibraryScreen({
  playlist,
  filter,
  inEdit = false,
  all = false,
  window,
  songImport: shared,
}: {
  playlist: ShelvedPlaylist | null
  filter: SongsFilter
  all?: 'all' | 'favourites' | false
  inEdit?: boolean
  window?: ReturnType<typeof usePending>
  songImport?: ReturnType<typeof useImportInto>
}) {
  const { t } = useTranslation('songs')
  const nameOf = usePlaylistName()
  const navigate = useNavigate()
  const q = useDeferredValue(filter.q)
  const laptop = useMediaQuery(LAPTOP)
  const page = useLibraryPage(
    playlist,
    { ...filter, q },
    { tree: all !== false, favouritesOnly: all === 'favourites', window },
  )
  const ownImport = useImportInto(playlist?.id ?? null)
  const songImport = shared ?? ownImport
  const drop = useSongDrop(songImport.importFiles)
  const groups = useGroupsData()
  useKeepSharesCurrent(groups.data, groups.reload)
  const clear = () =>
    void navigate({ to: '.', search: (was) => ({ ...was, q: '', key: 'any' }), replace: true })
  const { view } = page
  const create = (
    <NewActions page={page} playlist={playlist?.id ?? null} onImport={songImport.choose} />
  )
  const collections = useCollections('songs')
  const permits = usePermissions()
  const setSearch = useSetSearch<PlaylistSearch>()
  const playlistEditing = playlist ? collections.editing(playlist.id) : undefined
  const renames =
    playlist !== null && permits('renamePlaylist', { editable: playlistEditing !== undefined })
  const [draft, setDraft] = useState<PlaylistEdit | null>(null)
  const editing: PlaylistEdit | null =
    playlist && renames && inEdit ? (draft ?? { name: '', look: playlist.look }) : null
  const done = () => {
    if (playlist && editing && playlistEditing) {
      if (editing.name.trim()) playlistEditing.rename(playlist.id, editing.name)
      playlistEditing.setLook(playlist.id, editing.look)
    }
    setDraft(null)
    setSearch({ edit: false })
  }
  const empty = view.playlists.length === 0 && view.shown === 0
  const archived = playlist ? playlistArchive(page.layout, playlist.id).length : 0
  const screen = playlist
    ? nameOf(playlist)
    : all === 'favourites'
      ? t('places.favourites')
      : t('all.title')
  const searchAt = (at: 'row' | 'bar' | 'under') =>
    empty && !view.filtering ? null : (
      <LibrarySearch
        at={at}
        filter={filter}
        page={page}
        screen={screen}
        label={playlist ? t('playlist.search') : undefined}
      />
    )
  const count = empty ? null : (
    <CountSort
      count={
        page.select.on ? (
          <SelectAll select={page.select} />
        ) : (
          t('playlist.songCount', { count: view.shown })
        )
      }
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
  )
  return (
    <div
      className={cn('flex flex-col gap-3 pb-4', laptop && cn('gap-4', PLACE_COLUMN))}
      {...drop.dropProps}
    >
      <LibraryHeader
        page={page}
        playlist={playlist}
        all={all}
        search={laptop ? searchAt('bar') : undefined}
        create={create}
        count={empty ? undefined : t('playlist.songCount', { count: view.shown })}
        edit={
          playlist && renames
            ? {
                editing: editing !== null,
                onEdit: () => setSearch({ edit: true }),
                onDone: done,
              }
            : undefined
        }
      />
      {playlist && editing ? (
        <div className="w-full max-w-130">
          <PlaylistEditPanel
            value={editing}
            placeholder={nameOf(playlist)}
            onChange={setDraft}
            onDone={done}
          />
        </div>
      ) : null}
      {laptop ? (
        searchAt('under')
      ) : (
        <>
          <div className="-mt-2">{searchAt('row')}</div>
          {count}
        </>
      )}
      {empty ? (
        <LibraryEmpty
          page={page}
          place={playlist ? playlist.id : all === 'favourites' ? 'favourites' : 'home'}
          filter={filter}
          onClear={clear}
        />
      ) : laptop ? (
        <div className="flex flex-col gap-8">
          {all === 'all' && !view.filtering && !page.select.on ? (
            <PlaylistShelf look="grid" />
          ) : null}
          {all === 'all' && !view.filtering && !page.select.on ? (
            <Group level="section" surface="bare" title={t('all.title')}>
              <LibraryTable page={page} noPlaylists />
            </Group>
          ) : (
            <LibraryTable page={page} playlist={playlist} noPlaylists={all !== false} />
          )}
        </div>
      ) : page.select.on ? (
        <LibrarySelect page={page} playlist={playlist}>
          <SelectionBar page={page} playlist={playlist} />
        </LibrarySelect>
      ) : (
        <LibraryBrowse page={page} noPlaylists={all !== false} morePlaylists={null} />
      )}
      {playlist && archived > 0 && !page.select.on ? (
        <div className="card">
          <Row
            as="link"
            render={
              <Link
                to="/songs/playlists/$playlistId/archived"
                params={{ playlistId: playlist.id }}
              />
            }
            icon={Archive}
            paint="lilac"
            title={t('playlist.archivedCount', { count: archived })}
          />
        </div>
      ) : null}
      {page.select.on && (empty || laptop) ? (
        <SelectionBar page={page} playlist={playlist} />
      ) : null}
      <LibraryDialogs page={page} playlist={playlist} />
      {shared ? null : ownImport.view}
      {drop.panel}
    </div>
  )
}
