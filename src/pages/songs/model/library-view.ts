import {
  childPlaylists,
  playlistPath,
  subtreeIds,
  type CollectionId,
  type LibraryLayout,
  type LibrarySort,
  type SortDirection,
  type ShelvedPlaylist,
} from '@/entities/library'
import { entryAuthor, entryWords, type Entry, type PieceId } from '@/entities/piece'
import { matchesQuery } from '@/shared/lib'
import type { SongKey, SongsFilter } from './songs-filter'

interface SongGroup {
  readonly key: string
  readonly heading: string | null
  readonly playlist: CollectionId | null
  readonly entries: readonly Entry[]
}

interface PlaylistView {
  readonly playlist: ShelvedPlaylist
  readonly playlists: number
  readonly songs: number
  readonly learned: number
}

interface KeyCount {
  readonly key: SongKey
  readonly count: number
}

interface LibraryView {
  readonly playlists: readonly PlaylistView[]
  readonly here: PlaylistView | null
  readonly groups: readonly SongGroup[]
  readonly scope: readonly Entry[]
  readonly shown: number
  readonly hidden: number
  readonly filtering: boolean
  readonly keys: readonly KeyCount[]
}

export interface ViewLookups {
  readonly entryOf: (id: PieceId) => Entry | undefined
  readonly titleOf: (entry: Entry) => string
  readonly playlistName: (playlist: ShelvedPlaylist) => string
  readonly favourites: ReadonlySet<PieceId>
  readonly learned: ReadonlySet<PieceId>
  readonly opened: readonly PieceId[]
  readonly compare: (a: string, b: string) => number
  readonly home: string
  readonly allSongs: string
  readonly addedOf: (id: PieceId) => string | null
  readonly detailWords: (id: PieceId) => readonly string[]
  readonly keyName: (key: SongKey) => string
}

const isFiltering = (filter: SongsFilter): boolean => filter.q.trim() !== '' || filter.key !== 'any'

const songKey = (entry: Entry): SongKey | null => (entry.key === 'open' ? null : entry.key)

function keyCounts(
  entries: readonly Entry[],
  { keyName, compare }: Pick<ViewLookups, 'keyName' | 'compare'>,
): KeyCount[] {
  const counts = new Map<SongKey, number>()
  for (const entry of entries) {
    const key = songKey(entry)
    if (key !== null) counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  return [...counts]
    .map(([key, count]) => ({ key, count }))
    .toSorted((a, b) => b.count - a.count || compare(keyName(a.key), keyName(b.key)))
}

function sortSongs(
  entries: readonly Entry[],
  sort: LibrarySort,
  direction: SortDirection,
  {
    titleOf,
    opened,
    compare,
    addedOf,
  }: Pick<ViewLookups, 'titleOf' | 'opened' | 'compare' | 'addedOf'>,
): Entry[] {
  const way = direction === 'ascending' ? 1 : -1
  const byTitle = (a: Entry, b: Entry) => compare(titleOf(a), titleOf(b))
  if (sort === 'title') return entries.toSorted((a, b) => way * byTitle(a, b))
  if (sort === 'composer') {
    const by = (entry: Entry) => entryAuthor(entry) ?? ''
    return entries.toSorted(
      (a, b) =>
        Number(by(a) === '') - Number(by(b) === '') || way * compare(by(a), by(b)) || byTitle(a, b),
    )
  }
  const played = new Map(opened.map((id, index) => [id, -index]))
  const when = (entry: Entry): number | null =>
    sort === 'played'
      ? (played.get(entry.id) ?? null)
      : ((date) => (date === null ? null : Date.parse(date)))(addedOf(entry.id))
  return entries.toSorted((a, b) => {
    const x = when(a)
    const y = when(b)
    if (x === null || y === null) return Number(x === null) - Number(y === null)
    return way * (x - y)
  })
}

export function libraryView(
  layout: LibraryLayout,
  place: CollectionId | null,
  filter: SongsFilter,
  sort: LibrarySort,
  direction: SortDirection,
  lookups: ViewLookups,
  {
    tree = false,
    everySong = false,
    favouritesOnly = false,
  }: {
    tree?: boolean
    everySong?: boolean
    favouritesOnly?: boolean
  } = {},
): LibraryView {
  const inPlace = (entry: Entry) => !favouritesOnly || lookups.favourites.has(entry.id)
  const keeps = (entry: Entry) =>
    inPlace(entry) &&
    (filter.key === 'any' || songKey(entry) === filter.key) &&
    matchesQuery([...entryWords(entry), ...lookups.detailWords(entry.id)], filter.q)
  const entries = (ids: readonly PieceId[]) =>
    ids.flatMap((id) => {
      const entry = lookups.entryOf(id)
      return entry ? [entry] : []
    })
  const byName = (playlists: readonly ShelvedPlaylist[]) =>
    sort === 'title'
      ? playlists.toSorted((a, b) =>
          lookups.compare(lookups.playlistName(a), lookups.playlistName(b)),
        )
      : playlists
  const here = place === null ? null : layout.playlists.find((playlist) => playlist.id === place)
  const heldHere = place === null ? layout.home : (here?.items ?? [])
  const under =
    place === null
      ? layout.playlists.flatMap((playlist) =>
          playlist.parent === null ? subtreeIds(layout.playlists, playlist.id) : [],
        )
      : subtreeIds(layout.playlists, place).slice(1)
  const byId = new Map(layout.playlists.map((playlist) => [playlist.id, playlist]))
  const nested = under.flatMap((id) => byId.get(id) ?? [])
  const filtering = isFiltering(filter)
  const pathOf = (playlist: ShelvedPlaylist) =>
    playlistPath(layout.playlists, playlist.id)
      .slice(place === null ? 0 : playlistPath(layout.playlists, place).length)
      .map(lookups.playlistName)
      .join(' › ')

  const all = everySong && place === null && !filtering && !tree
  const lists = all
    ? [
        {
          playlist: null,
          heading: lookups.allSongs,
          songs: [...heldHere, ...nested.flatMap((f) => f.items)],
        },
      ]
    : tree
      ? [
          {
            playlist: here ?? null,
            heading: null,
            songs:
              place === null
                ? [...heldHere, ...nested.flatMap((playlist) => playlist.items)]
                : heldHere,
          },
        ]
      : filtering
        ? [
            ...nested.map((playlist) => ({
              playlist,
              heading: pathOf(playlist),
              songs: playlist.items,
            })),
            {
              playlist: here ?? null,
              heading: here ? lookups.playlistName(here) : lookups.home,
              songs: heldHere,
            },
          ]
        : [{ playlist: here ?? null, heading: null, songs: heldHere }]
  const named = all || (!tree && filtering && nested.length > 0)
  const groups = lists
    .map((list): SongGroup => ({
      key: all ? 'all' : (list.playlist?.id ?? 'home'),
      heading: named ? list.heading : null,
      playlist: list.playlist?.id ?? null,
      entries: sortSongs(entries(list.songs).filter(keeps), sort, direction, lookups),
    }))
    .filter((group) => group.entries.length > 0 || !filtering || tree)
  const scope =
    tree && place !== null
      ? entries(heldHere)
      : [...nested.flatMap((playlist) => entries(playlist.items)), ...entries(heldHere)]
  const shown = groups.reduce((sum, group) => sum + group.entries.length, 0)
  const total = filtering || tree ? scope.length : entries(heldHere).length
  const playlistView = (playlist: ShelvedPlaylist): PlaylistView => ({
    playlist,
    playlists: childPlaylists(layout.playlists, playlist.id).length,
    songs: playlist.items.length,
    learned: playlist.items.filter((id) => lookups.learned.has(id)).length,
  })
  const searched = filter.q.trim() !== ''
  return {
    playlists: (tree
      ? []
      : filtering
        ? searched
          ? byName(nested).filter((playlist) =>
              matchesQuery([lookups.playlistName(playlist)], filter.q),
            )
          : []
        : byName(childPlaylists(layout.playlists, place))
    ).map(playlistView),
    here: ((playlist) => (playlist ? playlistView(playlist) : null))(
      place === null ? undefined : layout.playlists.find((each) => each.id === place),
    ),
    groups,
    scope,
    shown,
    hidden: filtering ? total - shown : 0,
    filtering,
    keys: keyCounts(scope.filter(inPlace), lookups),
  }
}
