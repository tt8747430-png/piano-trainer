import {
  canMovePlaylist,
  childPlaylists,
  isFolderId,
  savedLayout,
  subtreeIds,
  wholeLibrary,
  withoutDescendants,
  type CollectionId,
  type LibraryCatalog,
  type LibraryLayout,
  type LibraryStore,
  type ShelvedEntry,
  type ShelvedPlaylist,
  type SongPlace,
} from '@/entities/library'
import { isPersonalSongId, type PieceId } from '@/entities/piece'
import { mergeVisibleOrder } from '@/shared/lib'

const LAST = Number.MAX_SAFE_INTEGER

export interface Moved {
  readonly id: PieceId
  readonly from: SongPlace
}

export interface PlaylistMoved {
  readonly id: CollectionId
  readonly parent: CollectionId | null
  readonly index: number
}

export function editLibrary(
  store: LibraryStore,
  catalog: LibraryCatalog,
  change: (layout: LibraryLayout) => LibraryLayout,
): void {
  store.setState(savedLayout(change(wholeLibrary(store.getState(), catalog))))
}

const insert = <T>(list: readonly T[], at: number, items: readonly T[]): T[] => [
  ...list.slice(0, at),
  ...items,
  ...list.slice(at),
]

const isLive = (layout: LibraryLayout, id: CollectionId | null): boolean =>
  id === null || layout.playlists.some((playlist) => playlist.id === id)

function placePlaylists(
  playlists: readonly ShelvedPlaylist[],
  placing: readonly ShelvedPlaylist[],
  parent: CollectionId | null,
  index = LAST,
): ShelvedPlaylist[] {
  const moving = new Set(placing.map((playlist) => playlist.id))
  const rest = playlists.filter((playlist) => !moving.has(playlist.id))
  const there = childPlaylists(rest, parent)
  const before = there[index]
  const last = there.at(-1)
  const at = before ? rest.indexOf(before) : last ? rest.indexOf(last) + 1 : rest.length
  return insert(
    rest,
    at,
    placing.map((playlist) => ({ ...playlist, parent })),
  )
}

function playlistPlace(
  playlists: readonly ShelvedPlaylist[],
  id: CollectionId,
): PlaylistMoved | null {
  const playlist = playlists.find((each) => each.id === id)
  if (!playlist) return null
  return {
    id,
    parent: playlist.parent,
    index: childPlaylists(playlists, playlist.parent).indexOf(playlist),
  }
}

function without(layout: LibraryLayout, ids: ReadonlySet<PieceId>): LibraryLayout {
  const keep = (songs: readonly PieceId[]) => songs.filter((id) => !ids.has(id))
  return {
    trash: layout.trash.filter((entry) => !ids.has(entry.id)),
    playlists: layout.playlists.map((playlist) => ({ ...playlist, items: keep(playlist.items) })),
    home: keep(layout.home),
    archive: layout.archive.flatMap((entry): ShelvedEntry[] => {
      if (entry.kind === 'song') return ids.has(entry.id) ? [] : [entry]
      return [
        {
          ...entry,
          playlist: { ...entry.playlist, items: keep(entry.playlist.items) },
          subplaylists: entry.subplaylists.map((each) => ({ ...each, items: keep(each.items) })),
        },
      ]
    }),
  }
}

export function placesOf(layout: LibraryLayout, ids: readonly PieceId[]): Moved[] {
  const at = new Map<PieceId, SongPlace>()
  layout.home.forEach((id, index) => at.set(id, { playlist: null, index }))
  for (const playlist of layout.playlists)
    playlist.items.forEach((id, index) => at.set(id, { playlist: playlist.id, index }))
  return ids.flatMap((id) => {
    const from = at.get(id)
    return from ? [{ id, from }] : []
  })
}

export const songPlacesOf = (
  layout: LibraryLayout,
  ids: readonly PieceId[],
  to: CollectionId | null,
): Moved[] =>
  isLive(layout, to) ? placesOf(layout, ids).filter((each) => each.from.playlist !== to) : []

export function moveSongs(
  layout: LibraryLayout,
  ids: readonly PieceId[],
  to: CollectionId | null,
): LibraryLayout {
  const moving = [...new Set(ids)]
  const rest = without(layout, new Set(moving))
  if (to === null) return { ...rest, home: [...rest.home, ...moving] }
  return {
    ...rest,
    playlists: rest.playlists.map((playlist) =>
      playlist.id === to ? { ...playlist, items: [...playlist.items, ...moving] } : playlist,
    ),
  }
}

const inserted = (songs: readonly PieceId[], moved: readonly Moved[]): PieceId[] =>
  moved
    .toSorted((a, b) => a.from.index - b.from.index)
    .reduce<PieceId[]>(
      (list, { id, from }) => insert(list, Math.min(from.index, list.length), [id]),
      [...songs],
    )

const archivedSongs = ({ archive }: LibraryLayout): Moved[] =>
  archive.flatMap((entry) => (entry.kind === 'song' ? [{ id: entry.id, from: entry.from }] : []))

function withAway(
  { home, playlists }: LibraryLayout,
  playlist: CollectionId | null,
  away: readonly Moved[],
): PieceId[] {
  const live = playlist === null ? home : playlists.find((each) => each.id === playlist)?.items
  return inserted(
    live ?? [],
    away.filter(({ from }) => from.playlist === playlist),
  )
}

const placesAmongAway = (
  layout: LibraryLayout,
  ids: readonly PieceId[],
  away: readonly Moved[],
): Moved[] =>
  placesOf(layout, ids).map(({ id, from: { playlist } }) => ({
    id,
    from: { playlist, index: withAway(layout, playlist, away).indexOf(id) },
  }))

function takenOut(
  layout: LibraryLayout,
  away: readonly Moved[],
  ids: readonly PieceId[],
): LibraryLayout {
  const back = new Set(ids)
  const staying = new Set(away.filter(({ id }) => !back.has(id)).map(({ id }) => id))
  const places = away
    .filter(({ id }) => back.has(id))
    .map(({ id, from: { playlist } }): Moved => {
      const all = withAway(layout, playlist, away)
      const before = all.slice(0, all.indexOf(id)).filter((song) => !staying.has(song))
      return { id, from: { playlist, index: before.length } }
    })
  return putBack(layout, places)
}

export function putBack(layout: LibraryLayout, moved: readonly Moved[]): LibraryLayout {
  const rest = without(layout, new Set(moved.map((each) => each.id)))
  const live = new Set(rest.playlists.map((playlist) => playlist.id))
  const into = (playlist: CollectionId | null, songs: readonly PieceId[]): PieceId[] =>
    inserted(
      songs,
      moved.filter((each) => each.from.playlist === playlist),
    )
  const homeless = moved
    .filter((each) => each.from.playlist !== null && !live.has(each.from.playlist))
    .map((each) => each.id)
  return {
    ...rest,
    playlists: rest.playlists.map((playlist) => ({
      ...playlist,
      items: into(playlist.id, playlist.items),
    })),
    home: [...into(null, rest.home), ...homeless],
  }
}

export function playlistPlacesOf(
  layout: LibraryLayout,
  ids: readonly CollectionId[],
  to: CollectionId | null,
): PlaylistMoved[] {
  if (!isLive(layout, to)) return []
  return withoutDescendants(layout.playlists, ids)
    .filter((id) => canMovePlaylist(layout.playlists, id, to))
    .flatMap((id) => playlistPlace(layout.playlists, id) ?? [])
    .filter((place) => place.parent !== to)
}

export function movePlaylists(
  layout: LibraryLayout,
  ids: readonly CollectionId[],
  to: CollectionId | null,
): LibraryLayout {
  const moving = new Set(playlistPlacesOf(layout, ids, to).map((place) => place.id))
  const playlists = layout.playlists.filter((playlist) => moving.has(playlist.id))
  return playlists.length > 0
    ? { ...layout, playlists: placePlaylists(layout.playlists, playlists, to) }
    : layout
}

export function putPlaylistsBack(
  layout: LibraryLayout,
  moved: readonly PlaylistMoved[],
): LibraryLayout {
  const playlists = moved
    .toSorted((a, b) => a.index - b.index)
    .reduce<ShelvedPlaylist[]>(
      (list, place) => {
        const playlist = list.find((each) => each.id === place.id)
        if (!playlist) return list
        const kept = place.parent === null || list.some((each) => each.id === place.parent)
        const parent = kept && canMovePlaylist(list, place.id, place.parent) ? place.parent : null
        return placePlaylists(
          list,
          [playlist],
          parent,
          parent === place.parent ? place.index : LAST,
        )
      },
      [...layout.playlists],
    )
  return { ...layout, playlists }
}

export function stillAt(
  { home, playlists }: LibraryLayout,
  {
    to,
    songs,
    playlists: moved,
  }: {
    readonly to: CollectionId | null
    readonly songs: readonly Moved[]
    readonly playlists: readonly PlaylistMoved[]
  },
) {
  const there = to === null ? home : (playlists.find(({ id }) => id === to)?.items ?? [])
  const inside = childPlaylists(playlists, to).map(({ id }) => id)
  return {
    songs: songs.filter(({ id }) => there.includes(id)),
    playlists: moved.filter(({ id }) => inside.includes(id)),
  }
}

export function archiveSongs(
  layout: LibraryLayout,
  ids: readonly PieceId[],
  at: number,
): LibraryLayout {
  const moved = placesAmongAway(layout, ids, archivedSongs(layout))
  const rest = without(layout, new Set(moved.map((each) => each.id)))
  const entries = moved.map((each): ShelvedEntry => ({ kind: 'song', ...each, at }))
  return { ...rest, archive: [...entries, ...rest.archive] }
}

function archivedPlaces(layout: LibraryLayout, ids: readonly PieceId[]): Moved[] {
  const wanted = new Set(ids)
  return [
    ...archivedSongs(layout),
    ...layout.archive.flatMap((entry) =>
      entry.kind === 'playlist'
        ? [entry.playlist, ...entry.subplaylists].flatMap(({ id: playlist, items }) =>
            items.map((id) => ({ id, from: { playlist, index: LAST } })),
          )
        : [],
    ),
  ].filter(({ id }) => wanted.has(id))
}

export function restoreSongs(layout: LibraryLayout, ids: readonly PieceId[]): LibraryLayout {
  const alone = archivedSongs(layout)
  const inPlaylists = archivedPlaces(layout, ids).filter(
    ({ id }) => !alone.some((each) => each.id === id),
  )
  return putBack(takenOut(layout, alone, ids), inPlaylists)
}

export function trashSongs(
  layout: LibraryLayout,
  ids: readonly PieceId[],
  at: number,
): LibraryLayout {
  const moved = [...placesAmongAway(layout, ids, layout.trash), ...archivedPlaces(layout, ids)]
  const rest = without(layout, new Set(moved.map((each) => each.id)))
  return { ...rest, trash: [...moved.map((each) => ({ ...each, at })), ...rest.trash] }
}

export const untrashSongs = (layout: LibraryLayout, ids: readonly PieceId[]): LibraryLayout =>
  takenOut(layout, layout.trash, ids)

export function archivePlaylist(
  layout: LibraryLayout,
  id: CollectionId,
  at: number,
): LibraryLayout {
  const place = playlistPlace(layout.playlists, id)
  const playlist = layout.playlists.find((each) => each.id === id)
  if (!place || !playlist) return layout
  const under = new Set(subtreeIds(layout.playlists, id))
  const subplaylists = layout.playlists.filter((each) => each.id !== id && under.has(each.id))
  return {
    ...layout,
    playlists: layout.playlists.filter((each) => !under.has(each.id)),
    archive: [
      { kind: 'playlist', playlist, subplaylists, index: place.index, at },
      ...layout.archive,
    ],
  }
}

export function restorePlaylist(
  layout: LibraryLayout,
  id: CollectionId,
  exact = false,
): LibraryLayout {
  const entry = layout.archive.find((each) => each.kind === 'playlist' && each.playlist.id === id)
  if (entry?.kind !== 'playlist') return layout
  const parent = isLive(layout, entry.playlist.parent) ? entry.playlist.parent : null
  const index = exact && parent === entry.playlist.parent ? entry.index : LAST
  return {
    ...layout,
    playlists: [
      ...placePlaylists(layout.playlists, [entry.playlist], parent, index),
      ...entry.subplaylists,
    ],
    archive: layout.archive.filter((each) => each !== entry),
  }
}

export function addPlaylist(
  layout: LibraryLayout,
  playlist: ShelvedPlaylist,
  songs: readonly PieceId[] = [],
): LibraryLayout {
  const rest = without(layout, new Set(songs))
  const made = { ...playlist, items: [...new Set(songs)] }
  const parent = isLive(rest, playlist.parent) ? playlist.parent : null
  return { ...rest, playlists: placePlaylists(rest.playlists, [made], parent) }
}

export function changePlaylist(
  layout: LibraryLayout,
  id: CollectionId,
  change: (playlist: ShelvedPlaylist) => ShelvedPlaylist,
): LibraryLayout {
  const each = (playlist: ShelvedPlaylist) => (playlist.id === id ? change(playlist) : playlist)
  return {
    ...layout,
    playlists: layout.playlists.map(each),
    archive: layout.archive.map((entry) =>
      entry.kind === 'playlist'
        ? { ...entry, playlist: each(entry.playlist), subplaylists: entry.subplaylists.map(each) }
        : entry,
    ),
  }
}

export function dropPlaylist(
  layout: LibraryLayout,
  id: CollectionId,
  catalog: LibraryCatalog,
  at: number,
): LibraryLayout {
  const kept = new Set(catalog.keptSongs)
  const collectionOf = new Map(
    catalog.collections.flatMap((collection) =>
      collection.items.map((song) => [song, collection.id] as const),
    ),
  )
  const isPersonal = (song: PieceId) =>
    kept.has(song) || (isPersonalSongId(song) && !collectionOf.has(song))
  const shelved = (entry: ShelvedEntry) =>
    entry.kind === 'playlist' ? [entry.playlist, ...entry.subplaylists] : []
  const archivedAt = layout.archive.findIndex((entry) =>
    shelved(entry).some((playlist) => playlist.id === id),
  )
  const entry = layout.archive[archivedAt]
  const beside = entry ? shelved(entry) : layout.playlists
  const under = new Set(subtreeIds(beside, id))
  const dropping = beside.filter((playlist) => under.has(playlist.id))
  if (dropping.length === 0) return layout
  const personalSongs = dropping.flatMap((playlist) => playlist.items.filter(isPersonal))
  const archived = dropping.flatMap((playlist): ShelvedEntry[] => {
    const songs = playlist.items.filter((song) => !isPersonal(song))
    if (!isFolderId(playlist.id))
      return [
        {
          kind: 'playlist',
          playlist: { ...playlist, parent: null, items: songs },
          subplaylists: [],
          index: LAST,
          at,
        },
      ]
    return songs.map((song) => ({
      kind: 'song',
      id: song,
      from: { playlist: collectionOf.get(song) ?? null, index: LAST },
      at,
    }))
  })
  const gone = new Set(dropping.map((playlist) => playlist.id))
  const rest = without(layout, new Set(personalSongs))
  const archive = rest.archive.flatMap((each): ShelvedEntry[] => {
    if (each.kind !== 'playlist') return [each]
    return gone.has(each.playlist.id)
      ? []
      : [{ ...each, subplaylists: each.subplaylists.filter(({ id }) => !gone.has(id)) }]
  })
  const trashed = personalSongs.map((song) => ({
    id: song,
    from: { playlist: null, index: LAST },
    at,
  }))
  return {
    ...rest,
    playlists: rest.playlists.filter((playlist) => !gone.has(playlist.id)),
    archive: insert(archive, entry ? archivedAt : 0, archived),
    trash: [...trashed, ...rest.trash],
  }
}

export const dropSongs = (layout: LibraryLayout, ids: readonly PieceId[]): LibraryLayout =>
  without(layout, new Set(ids))

export function orderPlaylists(
  layout: LibraryLayout,
  order: readonly CollectionId[],
): LibraryLayout {
  const byId = new Map(layout.playlists.map((playlist) => [playlist.id, playlist]))
  const ids = mergeVisibleOrder(
    layout.playlists.map((playlist) => playlist.id),
    order,
  )
  return { ...layout, playlists: ids.flatMap((id) => byId.get(id) ?? []) }
}

export const orderSongs = (
  layout: LibraryLayout,
  playlist: CollectionId,
  order: readonly PieceId[],
): LibraryLayout =>
  changePlaylist(layout, playlist, (each) => ({
    ...each,
    items: mergeVisibleOrder(each.items, order),
  }))
