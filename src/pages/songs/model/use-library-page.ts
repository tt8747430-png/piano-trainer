import { withChosen } from '@piano/ui/lib'
import { flipped, OPEN_SETTINGS } from '@/shared/lib'
import { useNavigate } from '@tanstack/react-router'
import { useLeavePlaylist } from './use-leave-playlist'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  placeIn,
  useLibraryStoreApi,
  useCollections,
  usePermissions,
  type CollectionId,
  type LibraryAct,
  type LibrarySort,
  type SortDirection,
  type ShelvedPlaylist,
} from '@/entities/library'
import { useSongsRepository, type PieceId } from '@/entities/piece'
import {
  setSort,
  setSortDirection,
  useLibraryActs,
  useNewPlaylist,
  type Moving,
} from '@/features/manage-items'
import type { CarryTarget } from '@/widgets/collection'
import { type LibraryView } from './library-view'
import { chosenAmong, toggledAll } from './selection'
import { useLibraryView, type LibraryViewOptions } from './use-library-view'
import { NO_FILTER, type SongsFilter } from './songs-filter'

export type Chosen = `playlist:${CollectionId}` | `song:${PieceId}`
export const playlistKey = (id: CollectionId): Chosen => `playlist:${id}`
export const songKey = (id: PieceId): Chosen => `song:${id}`
const rowsIn = (view: LibraryView): Chosen[] => [
  ...view.playlists.map((each) => playlistKey(each.playlist.id)),
  ...view.songs.map((entry) => songKey(entry.id)),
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
    songsOnly = false,
    window,
    ...options
  }: Omit<LibraryViewOptions, 'lists'> & {
    songsOnly?: boolean
    window?: ReturnType<typeof usePending> | undefined
  } = {},
) {
  const { t } = useTranslation('songs')
  const store = useLibraryStoreApi()
  const songs = useSongsRepository()
  const acts = useLibraryActs()
  const permits = usePermissions()
  const collections = useCollections('songs')
  const navigate = useNavigate()
  const leavePlaylist = useLeavePlaylist()
  const newPlaylist = useNewPlaylist()
  const ownWindow = usePending()
  const [pending, setPending] = window ?? ownWindow
  const [selecting, setSelecting] = useState(false)
  const [chosen, setChosen] = useState<ReadonlySet<Chosen>>(new Set())
  const shown = useLibraryView(playlist, filter, {
    ...options,
    lists: songsOnly ? 'songs' : selecting ? 'level' : 'everything',
  })
  const { layout, view, favourites, titleOf, playlistName } = shown
  const unfiltered = selecting && view.filtering ? shown.viewOf(NO_FILTER) : view

  const rows = rowsIn(view)
  const inHand = chosenAmong(rowsIn(unfiltered), chosen)
  const chosenSongs = inHand.flatMap((key) =>
    key.startsWith('song:') ? [key.slice('song:'.length)] : [],
  )
  const chosenPlaylists = layout.playlists.filter((each) => inHand.includes(playlistKey(each.id)))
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
  const placeOf = (id: PieceId) => {
    const at = view.filtering ? placeIn(layout, id) : null
    const held =
      at === null || at === 'archived' || at.playlist === (playlist?.id ?? null)
        ? undefined
        : layout.playlists.find((each) => each.id === at.playlist)
    return held ? playlistName(held) : undefined
  }

  const removed = (each: ShelvedPlaylist, remove: () => void) => {
    if (each.id !== playlist?.id) return remove()
    void leavePlaylist(each.id, playlist.parent ?? null).then(remove)
  }

  return {
    layout,
    view,
    keyName: shown.keyName,
    favourites,
    pending,
    open: setPending,
    close: () => setPending(null),
    newPlaylist: (parent: CollectionId | null) =>
      newPlaylist(
        parent,
        (id) => void navigate({ to: '/songs/playlists/$playlistId', params: { playlistId: id } }),
      ),
    deletePlaylist: (each: ShelvedPlaylist) => removed(each, () => acts.deletePlaylists([each])),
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
    placeOf,
    may,
    mayOnPlaylist,
    mayDelete,
    archivePlaylist: (each: ShelvedPlaylist) => removed(each, () => acts.archive([], [each])),
    sort: shown.sort,
    direction: shown.direction,
    setSort: (next: LibrarySort) => setSort(store, next),
    setDirection: (next: SortDirection) => setSortDirection(store, next),
    orderSongs: (order: readonly PieceId[]) => {
      if (playlist) acts.orderSongs(playlist.id, order)
    },
    moveOne: (moving: Moving, what: string) => setPending({ kind: 'move', moving, what }),
    select: {
      on: selecting,
      chosen,
      rows,
      replace: setChosen,
      count: inHand.length,
      all: rows.length > 0 && rows.every((key) => chosen.has(key)),
      songs: chosenSongs,
      playlists: chosenPlaylists,
      start: (first?: Chosen) => {
        setSelecting(true)
        setChosen(new Set(first ? [first] : []))
      },
      toggle: (key: Chosen) => setChosen((was) => flipped(was, key)),
      choose: (keys: readonly Chosen[], on: boolean) =>
        setChosen((was) => withChosen(was, keys, on)),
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
        acts.archive(chosenSongs, chosenPlaylists)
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
        else if ('zone' in target && target.zone === 'archive') acts.archive(songs, playlists)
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
        if (chosenPlaylists.length > 0) acts.deletePlaylists(chosenPlaylists, chosenSongs)
        else acts.trash(chosenSongs)
        exit()
      },
    },
  }
}

export type LibraryPage = ReturnType<typeof useLibraryPage>
