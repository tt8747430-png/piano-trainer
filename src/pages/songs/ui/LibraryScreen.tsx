import { useHoldsLine } from '@/widgets/collection'
import { Group, Row } from '@piano/ui'
import { Link, useNavigate } from '@tanstack/react-router'
import { Archive } from 'lucide-react'
import { useDeferredValue, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  playlistArchive,
  useCollections,
  usePlaylistName,
  usePermissions,
  type ShelvedPlaylist,
} from '@/entities/library'
import { PlaylistEditPanel, type PlaylistEdit } from '@/features/manage-items'
import { useGroupsData, useKeepSharesCurrent } from '@/features/share'
import { useOpenedFiles, useSongDrop } from '@/features/files'
import { useImportInto } from '../model/use-import-into'
import { cn, useMediaQuery, LAPTOP } from '@piano/ui/lib'
import { useSetSearch } from '@/shared/lib'
import type { PlaylistSearch, SongsFilter } from '../model/songs-filter'
import { useLibraryPage, type usePending } from '../model/use-library-page'
import { LibraryBrowse } from './LibraryBrowse'
import { LibraryDialogs } from './LibraryDialogs'
import { SongLibraryEmpty } from './SongLibraryEmpty'
import { LibraryHeader } from './LibraryHeader'
import { SearchEverything, SongLibrarySearch } from './SongLibrarySearch'
import { LibrarySelect } from './LibrarySelect'
import { SongLibraryTable } from './SongLibraryTable'
import { NewActions } from './NewActions'
import { PlaylistShelf } from './PlaylistShelf'
import { SelectAll } from './SelectAll'
import { SelectionBar } from './SelectionBar'
import { SongSort } from './SongSort'
import { SongOrder } from './SongOrder'

const PLAYLIST_ORDER = { sort: 'playlist', direction: 'descending' } as const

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
    {
      songsOnly: all !== false,
      favouritesOnly: all === 'favourites',
      window,
      ...(playlist && inEdit ? { order: PLAYLIST_ORDER } : {}),
    },
  )
  const ownImport = useImportInto(playlist?.id ?? null)
  const songImport = shared ?? ownImport
  const drop = useSongDrop(songImport.importFiles)
  useOpenedFiles(songImport.importFiles)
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
    playlist && renames && inEdit
      ? (draft ?? { name: nameOf(playlist), look: playlist.look })
      : null
  const done = () => {
    if (playlist && editing && playlistEditing) {
      const name = editing.name.trim()
      if (name && name !== nameOf(playlist)) playlistEditing.rename(playlist.id, name)
      playlistEditing.setLook(playlist.id, editing.look)
    }
    setDraft(null)
    setSearch({ edit: false })
  }
  const empty = view.playlists.length === 0 && view.songs.length === 0
  const holdsLine = useHoldsLine({
    playlists: all === false ? view.playlists.length : 0,
    songs: view.songs.length,
  })
  const archived = playlist ? playlistArchive(page.layout, playlist.id).length : 0
  const screen = playlist
    ? nameOf(playlist)
    : all === 'favourites'
      ? t('places.favourites')
      : t('all.title')
  const searches = view.filtering || (!empty && !editing)
  const search = searches ? (
    <SongLibrarySearch
      filter={filter}
      page={page}
      screen={screen}
      label={playlist ? t('playlist.search') : undefined}
    />
  ) : null
  const everything =
    searches && !empty && filter.q.trim() !== '' ? <SearchEverything query={filter.q} /> : null
  const count =
    empty || editing ? null : (
      <div className="flex flex-wrap items-center justify-between gap-x-3">
        <span className="section-label tabular-nums">
          {page.select.on ? <SelectAll select={page.select} /> : holdsLine}
        </span>
        <SongSort page={page} named />
      </div>
    )
  return (
    <div className={cn('flex flex-col gap-3 pb-4', laptop && 'gap-4')} {...drop.dropProps}>
      <LibraryHeader
        page={page}
        playlist={playlist}
        all={all}
        search={laptop ? search : undefined}
        create={create}
        count={empty ? undefined : holdsLine}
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
        everything
      ) : (
        <>
          <div className="-mt-2 flex flex-col gap-3">
            {search}
            {everything}
          </div>
          {count}
        </>
      )}
      {empty ? (
        <SongLibraryEmpty
          page={page}
          place={playlist ? playlist.id : all === 'favourites' ? 'favourites' : 'home'}
          filter={filter}
          onClear={clear}
        />
      ) : editing && !view.filtering && view.songs.length > 1 ? (
        <SongOrder page={page} />
      ) : laptop ? (
        <div className="flex flex-col gap-8">
          {all === 'all' && !view.filtering && !page.select.on ? (
            <PlaylistShelf look="grid" />
          ) : null}
          {all === 'all' && !view.filtering && !page.select.on ? (
            <Group level="section" surface="bare" title={t('all.title')}>
              <SongLibraryTable page={page} noPlaylists />
            </Group>
          ) : (
            <SongLibraryTable page={page} playlist={playlist} noPlaylists={all !== false} />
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
