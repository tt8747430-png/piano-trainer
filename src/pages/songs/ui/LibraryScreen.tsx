import { Link, useNavigate } from '@tanstack/react-router'
import { Archive } from 'lucide-react'
import { useDeferredValue, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { CountSort, Row } from '@/shared/ui'
import {
  folderArchive,
  LIBRARY_SORTS,
  libraryCatalog,
  SORT_DIRECTIONS,
  useFolderName,
  useLibraryStoreApi,
  usePermissions,
  type ShelvedFolder,
} from '@/entities/library'
import { editableSongs, useSongsRepository } from '@/entities/piece'
import { editFolder, FolderEditPanel, type FolderEdit } from '@/features/manage-items'
import { useGroupsData, useKeepSharesCurrent } from '@/features/share'
import { useSongDrop } from '@/features/files'
import { useImportInto } from '../model/use-import-into'
import { cn, useMediaQuery, useSetSearch, LAPTOP } from '@/shared/lib'
import { PLACE_COLUMN } from '@/widgets/collection'
import type { FolderSearch, SongsFilter } from '../model/songs-filter'
import { useLibraryPage } from '../model/use-library-page'
import { LibraryBrowse } from './LibraryBrowse'
import { LibraryDialogs } from './LibraryDialogs'
import { LibraryEmpty } from './LibraryEmpty'
import { LibraryHeader } from './LibraryHeader'
import { LibrarySearch, SearchEverywhere } from './LibrarySearch'
import { LibrarySelect } from './LibrarySelect'
import { LibraryTable } from './LibraryTable'
import { NewActions } from './NewActions'
import { SelectionBar } from './SelectionBar'

export function LibraryScreen({
  folder,
  filter,
  inEdit = false,
  all = false,
}: {
  folder: ShelvedFolder | null
  filter: SongsFilter
  all?: 'all' | 'favourites' | false
  inEdit?: boolean
}) {
  const { t } = useTranslation('songs')
  const nameOf = useFolderName()
  const navigate = useNavigate()
  const q = useDeferredValue(filter.q)
  const laptop = useMediaQuery(LAPTOP)
  const page = useLibraryPage(
    folder,
    { ...filter, q },
    { tree: all !== false, favouritesOnly: all === 'favourites' },
  )
  const songImport = useImportInto(folder?.id ?? null)
  const drop = useSongDrop(songImport.importFile)
  const groups = useGroupsData()
  useKeepSharesCurrent(groups.data, groups.reload)
  const clear = () =>
    void navigate({ to: '.', search: (was) => ({ ...was, q: '' }), replace: true })
  const { view } = page
  const store = useLibraryStoreApi()
  const songs = useSongsRepository()
  const permits = usePermissions()
  const setSearch = useSetSearch<FolderSearch>()
  const renames = folder !== null && permits('renameFolder', { builtIn: folder.builtIn })
  const [draft, setDraft] = useState<FolderEdit | null>(null)
  const editing: FolderEdit | null =
    folder && renames && inEdit
      ? (draft ?? { name: '', look: { picture: folder.picture, paint: folder.paint } })
      : null
  const done = () => {
    if (folder && editing) {
      editFolder(store, libraryCatalog(editableSongs(songs)), folder.id, {
        name: editing.name.trim() || folder.name,
        ...editing.look,
      })
    }
    setDraft(null)
    setSearch({ edit: false })
  }
  const empty = view.folders.length === 0 && view.shown === 0
  const archived = folder ? folderArchive(page.layout, folder.id).length : 0
  const screen = folder
    ? nameOf(folder)
    : all === 'favourites'
      ? t('places.favourites')
      : t('all.title')
  const search =
    (page.select.on && !laptop) || (empty && !view.filtering) ? null : (
      <LibrarySearch
        filter={filter}
        screen={screen}
        label={folder ? t('folder.search') : undefined}
        inBar={laptop}
      />
    )
  const count =
    empty || page.select.on ? null : (
      <CountSort
        count={t('folder.songCount', { count: view.shown })}
        label={t('sort.label')}
        sort={page.sort}
        sorts={LIBRARY_SORTS.map((value) => ({ value, label: t(`sort.${value}`) }))}
        onSort={page.setSort}
        ways={{
          way: page.direction,
          options: SORT_DIRECTIONS.map((value) => ({ value, label: t(`sort.${value}`) })),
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
        folder={folder}
        all={all}
        search={laptop ? search : undefined}
        count={empty ? undefined : t('folder.songCount', { count: view.shown })}
        edit={
          folder && renames
            ? {
                editing: editing !== null,
                onEdit: () => setSearch({ edit: true }),
                onDone: done,
              }
            : undefined
        }
      />
      {folder && editing ? (
        <div className="w-full max-w-130">
          <FolderEditPanel
            value={editing}
            placeholder={nameOf(folder)}
            onChange={setDraft}
            onDone={done}
          />
        </div>
      ) : null}
      {laptop ? (
        filter.q.trim() === '' ? null : (
          <SearchEverywhere query={filter.q} />
        )
      ) : (
        <>
          <div className="-mt-2">{search}</div>
          {count}
        </>
      )}
      {empty ? (
        <LibraryEmpty
          page={page}
          place={folder ? 'folder' : all === 'favourites' ? 'favourites' : 'home'}
          filter={filter}
          onClear={clear}
        />
      ) : laptop ? (
        <LibraryTable page={page} noFolders={all !== false} onClear={clear} />
      ) : page.select.on ? (
        <LibrarySelect page={page} folder={folder}>
          <SelectionBar page={page} folder={folder} />
        </LibrarySelect>
      ) : (
        <LibraryBrowse page={page} noFolders={all !== false} moreFolders={null} onClear={clear} />
      )}
      {folder && archived > 0 && !page.select.on ? (
        <div className="card">
          <Row
            as="link"
            render={
              <Link to="/songs/folders/$folderId/archived" params={{ folderId: folder.id }} />
            }
            icon={Archive}
            paint="lilac"
            title={t('folder.archivedCount', { count: archived })}
          />
        </div>
      ) : null}
      {!page.select.on ? (
        <NewActions page={page} folder={folder?.id ?? null} onImport={songImport.choose} />
      ) : empty || laptop ? (
        <SelectionBar page={page} folder={folder} />
      ) : null}
      <LibraryDialogs page={page} folder={folder} />
      {songImport.view}
      {drop.panel}
    </div>
  )
}
