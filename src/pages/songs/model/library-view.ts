import {
  childPlaylists,
  subtreeIds,
  type CollectionId,
  type LibraryLayout,
  type LibrarySort,
  type SortDirection,
  type ShelvedPlaylist,
} from '@/entities/library'
import { entryAuthor, entryWords, type Entry, type PieceId } from '@/entities/piece'
import { queryMatcher } from '@piano/ui/lib'
import type { SongKey, SongsFilter } from './songs-filter'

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

export interface LibraryView {
  readonly playlists: readonly PlaylistView[]
  readonly playlistsMove: boolean
  readonly songs: readonly Entry[]
  readonly whole: boolean
  readonly scope: readonly Entry[]
  readonly filtering: boolean
  readonly keys: readonly KeyCount[]
}

export interface ViewLookups {
  readonly entryOf: (id: PieceId) => Entry | undefined
  readonly titleOf: (entry: Entry) => string
  readonly playlistName: (playlist: ShelvedPlaylist) => string
  readonly favourites: ReadonlySet<PieceId>
  readonly learned: ReadonlySet<PieceId>
  readonly playedOf: (id: PieceId) => string | null
  readonly compare: (a: string, b: string) => number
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
    playedOf,
    compare,
    addedOf,
  }: Pick<ViewLookups, 'titleOf' | 'playedOf' | 'compare' | 'addedOf'>,
): Entry[] {
  if (sort === 'playlist') return [...entries]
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
  const when = ({ id }: Entry): number | null => {
    const date = (sort === 'played' ? playedOf(id) : null) ?? addedOf(id)
    return date === null ? null : Date.parse(date)
  }
  return entries.toSorted((a, b) => {
    const x = when(a)
    const y = when(b)
    if (x === null || y === null) return Number(x === null) - Number(y === null)
    return way * (x - y)
  })
}

export type Listed = 'songs' | 'everything' | 'level'

export function libraryView(
  layout: LibraryLayout,
  place: CollectionId | null,
  filter: SongsFilter,
  sort: LibrarySort,
  direction: SortDirection,
  lookups: ViewLookups,
  {
    lists = 'level',
    favouritesOnly = false,
  }: {
    lists?: Listed
    favouritesOnly?: boolean
  } = {},
): LibraryView {
  const inPlace = (entry: Entry) => !favouritesOnly || lookups.favourites.has(entry.id)
  const keeps = (entry: Entry) => filter.key === 'any' || songKey(entry) === filter.key
  const entries = (ids: readonly PieceId[]) =>
    ids.flatMap((id) => {
      const entry = lookups.entryOf(id)
      return entry ? [entry] : []
    })
  const byName = (playlists: readonly ShelvedPlaylist[]) =>
    sort === 'title'
      ? playlists.toSorted(
          (a, b) =>
            lookups.compare(lookups.playlistName(a), lookups.playlistName(b)) *
            (direction === 'ascending' ? 1 : -1),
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
  const scope = [
    ...nested.flatMap((playlist) => entries(playlist.items)),
    ...entries(heldHere),
  ].filter(inPlace)
  const wordsOf = (entry: Entry) => [...entryWords(entry), ...lookups.detailWords(entry.id)]
  const said = queryMatcher(
    [
      ...scope.filter(keeps).map(wordsOf),
      ...(lists === 'songs' ? [] : nested.map((playlist) => [lookups.playlistName(playlist)])),
    ],
    (words) => words,
    filter.q,
  )
  const whole = lists === 'everything' && place === null && !filtering
  const everywhere = filtering || (place === null && lists !== 'level')
  const listed = everywhere ? scope : entries(heldHere).filter(inPlace)
  const songs = sortSongs(
    listed.filter((entry) => keeps(entry) && said(wordsOf(entry))),
    sort,
    direction,
    lookups,
  )
  const playlistView = (playlist: ShelvedPlaylist): PlaylistView => ({
    playlist,
    playlists: childPlaylists(layout.playlists, playlist.id).length,
    songs: playlist.items.length,
    learned: playlist.items.filter((id) => lookups.learned.has(id)).length,
  })
  const searched = filter.q.trim() !== ''
  return {
    playlists: (lists === 'songs'
      ? []
      : filtering
        ? searched
          ? byName(nested).filter((playlist) => said([lookups.playlistName(playlist)]))
          : []
        : byName(childPlaylists(layout.playlists, place))
    ).map(playlistView),
    playlistsMove: !filtering && sort !== 'title',
    songs,
    whole,
    scope,
    filtering,
    keys: keyCounts(scope, lookups),
  }
}
