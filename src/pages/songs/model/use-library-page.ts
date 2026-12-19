import { OPEN_SETTINGS, pathTo, useForgetScreens } from '@/shared/lib'
import { useNavigate } from '@tanstack/react-router'
import { useCallback, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  libraryCatalog,
  selectDirection,
  selectFavourites,
  selectSort,
  useFolderName,
  useLibrary,
  useLibraryLayout,
  useLibraryStoreApi,
  useCollections,
  usePermissions,
  type CollectionId,
  type LibraryAct,
  type LibrarySort,
  type SortDirection,
  type ShelvedFolder,
} from '@/entities/library'
import {
  editableSongs,
  entryTitles,
  useRepertoire,
  useSongsRepository,
  type PieceId,
} from '@/entities/piece'
import { byLastOpened, selectLearned, selectPractised, useProgress } from '@/entities/progress'
import {
  orderFolders,
  orderSongs,
  setSort,
  setSortDirection,
  useLibraryActs,
  type FolderSheetTarget,
  type Moving,
} from '@/features/manage-items'
import { useKeyName, useLocale } from '@/shared/i18n'
import { parseKey } from '@/shared/lib/music'
import type { CarryTarget } from '@/widgets/collection'
import { libraryView } from './library-view'
import type { SongKey, SongsFilter } from './songs-filter'

export type Chosen = `folder:${CollectionId}` | `song:${PieceId}`
export const folderKey = (id: CollectionId): Chosen => `folder:${id}`
export const songKey = (id: PieceId): Chosen => `song:${id}`
export const isChosen = (key: string): key is Chosen =>
  key.startsWith('song:') || key.startsWith('folder:')

export type Pending =
  | { readonly kind: 'move'; readonly moving: Moving; readonly what: string }
  | { readonly kind: 'folder'; readonly target: FolderSheetTarget }
  | { readonly kind: 'delete-folder'; readonly folder: ShelvedFolder }
  | { readonly kind: 'delete-chosen' }
  | { readonly kind: 'new-song'; readonly record?: boolean }
  | { readonly kind: 'export-chosen'; readonly songs: readonly PieceId[]; readonly what: string }

export function useLibraryPage(
  folder: ShelvedFolder | null,
  filter: SongsFilter,
  {
    tree = false,
    favouritesOnly = false,
    order,
  }: {
    tree?: boolean
    favouritesOnly?: boolean
    order?: { readonly sort: LibrarySort; readonly direction: SortDirection }
  } = {},
) {
  const { t } = useTranslation('songs')
  const { t: tPiece } = useTranslation('piece')
  const locale = useLocale()
  const store = useLibraryStoreApi()
  const layout = useLibraryLayout()
  const repertoire = useRepertoire()
  const songs = useSongsRepository()
  const favourites = useLibrary(selectFavourites)
  const savedSort = useLibrary(selectSort)
  const savedDirection = useLibrary(selectDirection)
  const sort = order?.sort ?? savedSort
  const direction = order?.direction ?? savedDirection
  const details = useLibrary((state) => state.songDetails)
  const addedOf = useCallback((id: PieceId) => repertoire.entry(id)?.added ?? null, [repertoire])
  const detailWords = useCallback(
    (id: PieceId) => {
      const own = details[id]
      if (!own) return []
      return [...own.tags, own.genre ? tPiece(`details.genres.${own.genre}`) : '']
    },
    [details, tPiece],
  )
  const nameOfKey = useKeyName()
  const keyName = useCallback(
    (key: SongKey) => {
      const parsed = parseKey(key)
      return parsed ? nameOfKey(parsed) : key
    },
    [nameOfKey],
  )
  const practised = useProgress(selectPractised)
  const learnedSteps = useProgress(selectLearned)
  const folderName = useFolderName()
  const acts = useLibraryActs()
  const permits = usePermissions()
  const collections = useCollections('songs')
  const navigate = useNavigate()
  const forget = useForgetScreens()
  const [pending, setPending] = useState<Pending | null>(null)
  const [selecting, setSelecting] = useState(false)
  const [chosen, setChosen] = useState<ReadonlySet<Chosen>>(new Set())

  const view = useMemo(() => {
    const compare = new Intl.Collator(locale).compare
    return libraryView(
      layout,
      folder?.id ?? null,
      filter,
      sort,
      direction,
      {
        entryOf: (id) => repertoire.entry(id),
        titleOf: (entry) => entryTitles(entry, locale).primary,
        folderName,
        favourites: new Set(favourites),
        learned: new Set(
          Object.keys(learnedSteps).flatMap((step) =>
            step.startsWith('piece:') ? [step.slice('piece:'.length)] : [],
          ),
        ),
        opened: byLastOpened(practised),
        compare,
        home: t('library.home'),
        allSongs: t('table.songs'),
        addedOf,
        detailWords,
        keyName,
      },
      { tree, everySong: !tree && !selecting, favouritesOnly },
    )
  }, [
    layout,
    folder,
    filter,
    sort,
    direction,
    repertoire,
    locale,
    folderName,
    favourites,
    learnedSteps,
    practised,
    addedOf,
    detailWords,
    keyName,
    t,
    tree,
    selecting,
    favouritesOnly,
  ])

  const rows: Chosen[] = [
    ...view.folders.map((each) => folderKey(each.folder.id)),
    ...view.groups.flatMap((group) => group.entries.map((entry) => songKey(entry.id))),
  ]
  const inSight = rows.filter((key) => chosen.has(key))
  const chosenSongs = inSight.flatMap((key) =>
    key.startsWith('song:') ? [key.slice('song:'.length)] : [],
  )
  const chosenFolders = layout.folders.filter((each) => inSight.includes(folderKey(each.id)))
  const catalog = () => libraryCatalog(editableSongs(songs))
  const editable = (id: CollectionId) => collections.editing(id) !== undefined
  const may = (act: LibraryAct) =>
    permits(act, { editable: folder === null || editable(folder.id) })
  const mayOnFolder = (act: LibraryAct, each: ShelvedFolder) =>
    permits(act, { editable: editable(each.id) })
  const mayDelete = (id: PieceId) =>
    permits('deleteSong', { editable: songs.editing(id) !== undefined })
  const accepts = (
    songs: readonly PieceId[],
    folders: readonly ShelvedFolder[],
    target: CarryTarget,
  ) => {
    if ('into' in target) {
      const into = layout.folders.find((each) => each.id === target.into)
      return (
        into !== undefined && may('moveOut') && permits('moveIn', { editable: editable(into.id) })
      )
    }
    if (target.zone === 'out') return may('moveOut')
    return (
      (songs.length === 0 || may('archiveSong')) &&
      folders.every((each) => mayOnFolder('archiveFolder', each))
    )
  }
  const rowsOf = (keys: readonly Chosen[]) => {
    const songs = keys.flatMap((key) =>
      key.startsWith('song:') ? [key.slice('song:'.length)] : [],
    )
    const folderIds = new Set(
      keys.flatMap((key) => (key.startsWith('folder:') ? [key.slice('folder:'.length)] : [])),
    )
    return { songs, folders: layout.folders.filter((each) => folderIds.has(each.id)) }
  }
  const exit = () => {
    setSelecting(false)
    setChosen(new Set())
  }
  const titleOf = (id: PieceId) => {
    const entry = repertoire.entry(id)
    return entry ? entryTitles(entry, locale).primary : id
  }

  return {
    layout,
    view,
    keyName,
    favourites,
    pending,
    open: setPending,
    close: () => setPending(null),
    editFolder: (id: CollectionId) =>
      void navigate({
        to: '/songs/folders/$folderId',
        params: { folderId: id },
        search: { edit: true },
      }),
    openSong: (id: PieceId, where: 'play' | 'edit' | 'settings') =>
      void navigate(
        where === 'play'
          ? { to: '/play/$pieceId', params: { pieceId: id } }
          : where === 'edit'
            ? { to: '/edit/$pieceId', params: { pieceId: id } }
            : { to: '/songs/$pieceId', params: { pieceId: id }, state: OPEN_SETTINGS },
      ),
    atHome: folder === null,
    acts,
    titleOf,
    may,
    mayOnFolder,
    mayDelete,
    archive: (ids: readonly PieceId[]) => acts.archive(ids),
    trash: (ids: readonly PieceId[]) => acts.trash(ids),
    sort,
    direction,
    setSort: (next: LibrarySort) => setSort(store, next),
    setDirection: (next: SortDirection) => setSortDirection(store, next),
    sortable: !view.filtering,
    orderFolders: (order: CollectionId[]) => orderFolders(store, catalog(), order),
    moveOne: (moving: Moving, what: string) => setPending({ kind: 'move', moving, what }),
    orderSongs: (order: PieceId[]) => orderSongs(store, catalog(), folder?.id ?? null, order),
    select: {
      on: selecting,
      chosen,
      count: inSight.length,
      all: rows.length > 0 && rows.every((key) => chosen.has(key)),
      songs: chosenSongs,
      folders: chosenFolders,
      start: (first?: Chosen) => {
        setSelecting(true)
        setChosen(new Set(first ? [first] : []))
      },
      toggle: (key: Chosen) =>
        setChosen((was) => {
          const next = new Set(was)
          if (next.has(key)) next.delete(key)
          else next.add(key)
          return next
        }),
      toggleAll: () =>
        setChosen((was) => (rows.every((key) => was.has(key)) ? new Set() : new Set(rows))),
      exit,
      allFavourite: chosenSongs.length > 0 && chosenSongs.every((id) => favourites.includes(id)),
      favourite: () => {
        acts.favourite(chosenSongs, !chosenSongs.every((id) => favourites.includes(id)))
        exit()
      },
      move: () =>
        setPending({
          kind: 'move',
          moving: { songs: chosenSongs, folders: chosenFolders.map((each) => each.id) },
          what: t('select.count', { count: inSight.length }),
        }),
      export: () =>
        setPending({
          kind: 'export-chosen',
          songs: chosenSongs,
          what: t('select.count', { count: chosenSongs.length }),
        }),
      archive: () => {
        acts.archiveChosen(chosenSongs, chosenFolders)
        exit()
      },
      carried: (key: Chosen): Chosen[] => (chosen.has(key) ? inSight : [key]),
      accepts: (keys: readonly Chosen[], target: CarryTarget) => {
        const { songs, folders } = rowsOf(keys)
        return accepts(songs, folders, target)
      },
      carry: (keys: readonly Chosen[], target: CarryTarget) => {
        const { songs, folders } = rowsOf(keys)
        if (!accepts(songs, folders, target)) return
        const moving = { songs, folders: folders.map((each) => each.id) }
        const into =
          'into' in target ? layout.folders.find((each) => each.id === target.into) : undefined
        if (into) acts.move(moving, into.id)
        else if ('zone' in target && target.zone === 'out')
          acts.move(moving, folder?.parent ?? null)
        else if ('zone' in target && target.zone === 'archive') acts.archiveChosen(songs, folders)
        else return
        exit()
      },
      movable: inSight.length > 0 && may('moveOut'),
      archivable:
        inSight.length > 0 &&
        (chosenSongs.length === 0 || may('archiveSong')) &&
        chosenFolders.every((each) => mayOnFolder('archiveFolder', each)),
      deletable:
        inSight.length > 0 &&
        chosenSongs.every(mayDelete) &&
        chosenFolders.every((each) => mayOnFolder('deleteFolder', each)),
      delete: () => {
        if (chosenFolders.length > 0) {
          setPending({ kind: 'delete-chosen' })
          return
        }
        acts.trash(chosenSongs)
        exit()
      },
    },
    leave: () => {
      if (folder) forget(pathTo('/songs/folders/$folderId', { folderId: folder.id }))
      void (folder?.parent
        ? navigate({
            to: '/songs/folders/$folderId',
            params: { folderId: folder.parent },
            replace: true,
          })
        : navigate({ to: '/songs', replace: true }))
    },
  }
}

export type LibraryPage = ReturnType<typeof useLibraryPage>
