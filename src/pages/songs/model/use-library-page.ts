import { useKeyName, useLocale } from '@piano/ui/lib'
import { OPEN_SETTINGS, pathTo, useForgetScreens } from '@/shared/lib'
import { useNavigate } from '@tanstack/react-router'
import { useCallback, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  libraryCatalog,
  selectDirection,
  selectFavourites,
  selectSort,
  usePlaylistName,
  useLibrary,
  useLibraryLayout,
  useLibraryStoreApi,
  useCollections,
  usePermissions,
  type CollectionId,
  type LibraryAct,
  type LibrarySort,
  type SortDirection,
  type ShelvedPlaylist,
} from '@/entities/library'
import {
  editableSongs,
  entryTitles,
  useCreditNames,
  useRepertoire,
  useSongsRepository,
  type PieceId,
} from '@/entities/piece'
import { selectLearned, selectPractised, useProgress } from '@/entities/progress'
import {
  orderPlaylists,
  orderSongs,
  setSort,
  setSortDirection,
  useLibraryActs,
  useDeletePlaylist,
  useNewPlaylist,
  type Moving,
} from '@/features/manage-items'
import { parseKey } from '@piano/music'
import type { CarryTarget } from '@/widgets/collection'
import { libraryView, type LibraryView } from './library-view'
import { useDeleteChosen } from './use-delete-chosen'
import { chosenAmong, toggledAll } from './selection'
import { NO_FILTER, type SongKey, type SongsFilter } from './songs-filter'

export type Chosen = `playlist:${CollectionId}` | `song:${PieceId}`
export const playlistKey = (id: CollectionId): Chosen => `playlist:${id}`
export const songKey = (id: PieceId): Chosen => `song:${id}`
const rowsIn = (view: LibraryView): Chosen[] => [
  ...view.playlists.map((each) => playlistKey(each.playlist.id)),
  ...view.groups.flatMap((group) => group.entries.map((entry) => songKey(entry.id))),
]
export const isChosen = (key: string): key is Chosen =>
  key.startsWith('song:') || key.startsWith('playlist:')

export type AddTo = CollectionId | 'favourites'

export type Pending =
  | { readonly kind: 'move'; readonly moving: Moving; readonly what: string }
  | { readonly kind: 'add-songs'; readonly to: AddTo }
  | { readonly kind: 'new-song'; readonly record?: boolean }
  | { readonly kind: 'export-chosen'; readonly songs: readonly PieceId[]; readonly what: string }

export const usePending = () => useState<Pending | null>(null)

export function useLibraryPage(
  playlist: ShelvedPlaylist | null,
  filter: SongsFilter,
  {
    tree = false,
    favouritesOnly = false,
    order,
    window,
  }: {
    tree?: boolean
    favouritesOnly?: boolean
    order?: { readonly sort: LibrarySort; readonly direction: SortDirection }
    window?: ReturnType<typeof usePending> | undefined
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
  const said = useCreditNames()
  const detailWords = useCallback(
    (id: PieceId) => {
      const entry = repertoire.entry(id)
      const authors = (entry?.credits ?? []).flatMap((credit) =>
        credit.role === 'unknown' ? [] : [said(credit.names)],
      )
      const own = details[id]
      if (!own) return authors
      return [...authors, ...own.tags, own.genre ? tPiece(`details.genres.${own.genre}`) : '']
    },
    [details, repertoire, said, tPiece],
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
  const playlistName = usePlaylistName()
  const acts = useLibraryActs()
  const permits = usePermissions()
  const collections = useCollections('songs')
  const navigate = useNavigate()
  const forget = useForgetScreens()
  const newPlaylist = useNewPlaylist()
  const deletePlaylist = useDeletePlaylist()
  const deleteChosen = useDeleteChosen()
  const ownWindow = usePending()
  const [pending, setPending] = window ?? ownWindow
  const [selecting, setSelecting] = useState(false)
  const [chosen, setChosen] = useState<ReadonlySet<Chosen>>(new Set())

  const [view, unfiltered] = useMemo(() => {
    const compare = new Intl.Collator(locale).compare
    const viewOf = (by: SongsFilter) =>
      libraryView(
        layout,
        playlist?.id ?? null,
        by,
        sort,
        direction,
        {
          entryOf: (id) => repertoire.entry(id),
          titleOf: (entry) => entryTitles(entry, locale).primary,
          playlistName,
          favourites: new Set(favourites),
          learned: new Set(
            Object.keys(learnedSteps).flatMap((step) =>
              step.startsWith('piece:') ? [step.slice('piece:'.length)] : [],
            ),
          ),
          playedOf: (id) => practised[id] ?? null,
          compare,
          home: t('library.home'),
          allSongs: t('table.songs'),
          addedOf,
          detailWords,
          keyName,
        },
        { tree, everySong: !tree && !selecting, favouritesOnly },
      )
    const shown = viewOf(filter)
    return [shown, selecting && shown.filtering ? viewOf(NO_FILTER) : shown]
  }, [
    layout,
    playlist,
    filter,
    sort,
    direction,
    repertoire,
    locale,
    playlistName,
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

  const rows = rowsIn(view)
  const inHand = chosenAmong(rowsIn(unfiltered), chosen)
  const chosenSongs = inHand.flatMap((key) =>
    key.startsWith('song:') ? [key.slice('song:'.length)] : [],
  )
  const chosenPlaylists = layout.playlists.filter((each) => inHand.includes(playlistKey(each.id)))
  const catalog = () => libraryCatalog(editableSongs(songs))
  const editable = (id: CollectionId) => collections.editing(id) !== undefined
  const may = (act: LibraryAct) =>
    permits(act, { editable: playlist === null || editable(playlist.id) })
  const mayOnPlaylist = (act: LibraryAct, each: ShelvedPlaylist) =>
    permits(act, { editable: editable(each.id) })
  const mayDelete = (id: PieceId) =>
    permits('deleteSong', { editable: songs.editing(id) !== undefined })
  const accepts = (
    songs: readonly PieceId[],
    playlists: readonly ShelvedPlaylist[],
    target: CarryTarget,
  ) => {
    if ('into' in target) {
      const into = layout.playlists.find((each) => each.id === target.into)
      return (
        into !== undefined && may('moveOut') && permits('moveIn', { editable: editable(into.id) })
      )
    }
    if (target.zone === 'out') return may('moveOut')
    return (
      (songs.length === 0 || may('archiveSong')) &&
      playlists.every((each) => mayOnPlaylist('archivePlaylist', each))
    )
  }
  const rowsOf = (keys: readonly Chosen[]) => {
    const songs = keys.flatMap((key) =>
      key.startsWith('song:') ? [key.slice('song:'.length)] : [],
    )
    const playlistIds = new Set(
      keys.flatMap((key) => (key.startsWith('playlist:') ? [key.slice('playlist:'.length)] : [])),
    )
    return { songs, playlists: layout.playlists.filter((each) => playlistIds.has(each.id)) }
  }
  const exit = () => {
    setSelecting(false)
    setChosen(new Set())
  }
  const titleOf = (id: PieceId) => {
    const entry = repertoire.entry(id)
    return entry ? entryTitles(entry, locale).primary : id
  }

  const leave = () => {
    if (playlist) forget(pathTo('/songs/playlists/$playlistId', { playlistId: playlist.id }))
    void (playlist?.parent
      ? navigate({
          to: '/songs/playlists/$playlistId',
          params: { playlistId: playlist.parent },
          replace: true,
        })
      : navigate({ to: '/songs', replace: true }))
  }

  return {
    layout,
    view,
    keyName,
    favourites,
    pending,
    open: setPending,
    close: () => setPending(null),
    newPlaylist: (parent: CollectionId | null) =>
      newPlaylist(
        parent,
        (id) => void navigate({ to: '/songs/playlists/$playlistId', params: { playlistId: id } }),
      ),
    deletePlaylist: (each: ShelvedPlaylist) =>
      void deletePlaylist(each, each.id === playlist?.id ? leave : undefined),
    editPlaylist: (id: CollectionId) =>
      void navigate({
        to: '/songs/playlists/$playlistId',
        params: { playlistId: id },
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
    atHome: playlist === null,
    acts,
    titleOf,
    may,
    mayOnPlaylist,
    mayDelete,
    archive: (ids: readonly PieceId[]) => acts.archive(ids),
    trash: (ids: readonly PieceId[]) => acts.trash(ids),
    sort,
    direction,
    setSort: (next: LibrarySort) => setSort(store, next),
    setDirection: (next: SortDirection) => setSortDirection(store, next),
    orderPlaylists: (order: CollectionId[]) => orderPlaylists(store, catalog(), order),
    moveOne: (moving: Moving, what: string) => setPending({ kind: 'move', moving, what }),
    orderSongs: (order: PieceId[]) => orderSongs(store, catalog(), playlist?.id ?? null, order),
    select: {
      on: selecting,
      chosen,
      count: inHand.length,
      all: rows.length > 0 && rows.every((key) => chosen.has(key)),
      songs: chosenSongs,
      playlists: chosenPlaylists,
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
      toggleAll: () => setChosen((was) => toggledAll(rows, was)),
      exit,
      allFavourite: chosenSongs.length > 0 && chosenSongs.every((id) => favourites.includes(id)),
      favourite: () => {
        acts.favourite(chosenSongs, !chosenSongs.every((id) => favourites.includes(id)))
        exit()
      },
      move: () =>
        setPending({
          kind: 'move',
          moving: { songs: chosenSongs, playlists: chosenPlaylists.map((each) => each.id) },
          what: t('select.count', { count: inHand.length }),
        }),
      export: () =>
        setPending({
          kind: 'export-chosen',
          songs: chosenSongs,
          what: t('select.count', { count: chosenSongs.length }),
        }),
      archive: () => {
        acts.archiveChosen(chosenSongs, chosenPlaylists)
        exit()
      },
      carried: (key: Chosen): Chosen[] => (chosen.has(key) ? inHand : [key]),
      accepts: (keys: readonly Chosen[], target: CarryTarget) => {
        const { songs, playlists } = rowsOf(keys)
        return accepts(songs, playlists, target)
      },
      carry: (keys: readonly Chosen[], target: CarryTarget) => {
        const { songs, playlists } = rowsOf(keys)
        if (!accepts(songs, playlists, target)) return
        const moving = { songs, playlists: playlists.map((each) => each.id) }
        const into =
          'into' in target ? layout.playlists.find((each) => each.id === target.into) : undefined
        if (into) acts.move(moving, into.id)
        else if ('zone' in target && target.zone === 'out')
          acts.move(moving, playlist?.parent ?? null)
        else if ('zone' in target && target.zone === 'archive') acts.archiveChosen(songs, playlists)
        else return
        exit()
      },
      movable: inHand.length > 0 && may('moveOut'),
      archivable:
        inHand.length > 0 &&
        (chosenSongs.length === 0 || may('archiveSong')) &&
        chosenPlaylists.every((each) => mayOnPlaylist('archivePlaylist', each)),
      deletable:
        inHand.length > 0 &&
        chosenSongs.every(mayDelete) &&
        chosenPlaylists.every((each) => mayOnPlaylist('deletePlaylist', each)),
      delete: () => {
        if (chosenPlaylists.length > 0) {
          void deleteChosen({ songs: chosenSongs, playlists: chosenPlaylists, titleOf }, exit)
          return
        }
        acts.trash(chosenSongs)
        exit()
      },
    },
    leave,
  }
}

export type LibraryPage = ReturnType<typeof useLibraryPage>
