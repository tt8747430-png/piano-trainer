import type { CoverLook } from '@piano/ui/music'
import type { PieceId } from '@/entities/piece/@x/library'
import type { CatalogSongCollection } from './catalog'
import { isBuiltInPlaylistId, isFolderId, type CollectionId } from './collection'
import type { LibraryState } from './store'
import { reachablePlaylists } from './tree'
import {
  DEFAULT_PLAYLIST_LOOK,
  isOwnPlaylist,
  type ArchiveEntry,
  type ShelfRecord,
  type SongPlace,
  type TrashedSong,
} from './types'

export interface LibraryCatalog {
  readonly collections: readonly CatalogSongCollection[]
  readonly keptSongs: readonly PieceId[]
}

export interface ShelvedPlaylist {
  readonly id: CollectionId
  readonly name: string
  readonly look: CoverLook
  readonly parent: CollectionId | null
  readonly items: readonly PieceId[]
}

interface Shelving extends ShelvedPlaylist {
  items: PieceId[]
}

export type ShelvedEntry =
  | { readonly kind: 'song'; readonly id: PieceId; readonly from: SongPlace; readonly at: number }
  | {
      readonly kind: 'playlist'
      readonly playlist: ShelvedPlaylist
      readonly subplaylists: readonly ShelvedPlaylist[]
      readonly index: number
      readonly at: number
    }

export interface LibraryLayout {
  readonly playlists: readonly ShelvedPlaylist[]
  readonly home: readonly PieceId[]
  readonly archive: readonly ShelvedEntry[]
  readonly trash: readonly TrashedSong[]
}

export type ShelfState = Pick<
  LibraryState,
  'collections' | 'placements' | 'playlistOrder' | 'home' | 'archive' | 'trash'
>

const AT_THE_END: SongPlace = { playlist: null, index: Number.MAX_SAFE_INTEGER }

export const arrangeLibrary = (state: ShelfState, catalog: LibraryCatalog): LibraryLayout =>
  arranged(state, catalog, 'shown')

export const wholeLibrary = (state: ShelfState, catalog: LibraryCatalog): LibraryLayout =>
  arranged(withMissingParents(state, catalog), catalog, 'whole')

function withMissingParents(state: ShelfState, catalog: LibraryCatalog): ShelfState {
  const live = [...state.collections, ...state.placements]
  const held = new Set([
    ...live.map((record) => record.id),
    ...state.archive.flatMap((entry) =>
      entry.kind === 'playlist'
        ? [entry.playlist.id, ...entry.subplaylists.map((each) => each.id)]
        : [],
    ),
    ...catalog.collections.map((collection) => collection.id),
  ])
  const missing = new Set(
    live.flatMap(({ parent }) =>
      isBuiltInPlaylistId(parent) && !held.has(parent) ? [parent] : [],
    ),
  )
  return {
    ...state,
    placements: [
      ...state.placements,
      ...[...missing].map((id) => ({ id, parent: null, items: [] })),
    ],
  }
}

function arranged(
  state: ShelfState,
  catalog: LibraryCatalog,
  holding: 'shown' | 'whole',
): LibraryLayout {
  const whole = holding === 'whole'
  const collectionOf = new Map<PieceId, CollectionId>()
  const catalogLook = new Map<CollectionId, CoverLook>()
  for (const collection of catalog.collections) {
    catalogLook.set(collection.id, collection.look)
    for (const song of collection.items) collectionOf.set(song, collection.id)
  }
  const kept = new Set(catalog.keptSongs)
  const placed = new Set<PieceId>()
  const take = (songs: readonly PieceId[]): PieceId[] =>
    songs.filter(
      (id) =>
        (whole || collectionOf.has(id) || kept.has(id)) &&
        !placed.has(id) &&
        Boolean(placed.add(id)),
    )
  const shelve = (record: ShelfRecord): Shelving[] => {
    if (isOwnPlaylist(record))
      return [
        {
          id: record.id,
          name: record.name,
          look: record.look,
          parent: record.parent,
          items: take(record.items),
        },
      ]
    const look = catalogLook.get(record.id) ?? (whole ? DEFAULT_PLAYLIST_LOOK : undefined)
    return look
      ? [{ id: record.id, name: '', look, parent: record.parent, items: take(record.items) }]
      : []
  }

  const inTrash = (id: PieceId) => (whole ? !collectionOf.has(id) : kept.has(id))
  const trash = state.trash.filter((entry) => inTrash(entry.id) && take([entry.id]).length > 0)
  const rank = (id: CollectionId) => {
    const at = state.playlistOrder.indexOf(id)
    return at < 0 ? state.playlistOrder.length : at
  }
  const playlists = reachablePlaylists(
    [...state.collections, ...state.placements]
      .flatMap(shelve)
      .toSorted((a, b) => rank(a.id) - rank(b.id)),
  )
  const home = take(state.home)
  const archived: Shelving[] = []
  const archive = state.archive.flatMap((entry): ShelvedEntry[] => {
    if (entry.kind === 'song') return take([entry.id]).length > 0 ? [entry] : []
    const [playlist] = shelve(entry.playlist)
    if (!playlist) {
      const songs = [entry.playlist, ...entry.subplaylists].flatMap((record) => take(record.items))
      archived.push(...entry.subplaylists.flatMap(shelve))
      return songs.map((id) => ({ kind: 'song', id, from: AT_THE_END, at: entry.at }))
    }
    const subplaylists = reachablePlaylists([
      { ...playlist, parent: null },
      ...entry.subplaylists.flatMap(shelve),
    ])
      .slice(1)
      .map((each) => (each.parent === null ? { ...each, parent: playlist.id } : each))
    archived.push(playlist, ...subplaylists)
    return [{ ...entry, playlist, subplaylists }]
  })
  const held = new Set([...playlists, ...archived].map((playlist) => playlist.id))
  for (const collection of catalog.collections)
    if (!held.has(collection.id))
      playlists.push({
        id: collection.id,
        name: '',
        look: collection.look,
        parent: null,
        items: [],
      })

  const playlistOf = new Map([...playlists, ...archived].map((playlist) => [playlist.id, playlist]))
  for (const collection of catalog.collections)
    for (const song of collection.items)
      if (!placed.has(song)) {
        placed.add(song)
        playlistOf.get(collection.id)?.items.push(song)
      }
  home.push(...catalog.keptSongs.filter((id) => !placed.has(id)))
  return { playlists, home, archive, trash }
}

export function savedLayout(layout: LibraryLayout): ShelfState {
  const recordOf = ({ id, name, look, parent, items }: ShelvedPlaylist): ShelfRecord =>
    isFolderId(id) ? { id, kind: 'songs', name, look, parent, items } : { id, parent, items }
  const records = layout.playlists.map(recordOf)
  return {
    collections: records.filter(isOwnPlaylist),
    placements: records.filter((record) => !isOwnPlaylist(record)),
    playlistOrder: layout.playlists.map((playlist) => playlist.id),
    home: layout.home,
    trash: layout.trash,
    archive: layout.archive.map((entry): ArchiveEntry =>
      entry.kind === 'song'
        ? entry
        : {
            ...entry,
            playlist: recordOf(entry.playlist),
            subplaylists: entry.subplaylists.map(recordOf),
          },
    ),
  }
}

export function livePlaceIn(layout: LibraryLayout, id: PieceId): SongPlace | null {
  const atHome = layout.home.indexOf(id)
  if (atHome >= 0) return { playlist: null, index: atHome }
  for (const playlist of layout.playlists) {
    const index = playlist.items.indexOf(id)
    if (index >= 0) return { playlist: playlist.id, index }
  }
  return null
}

export function placeIn(
  layout: LibraryLayout,
  id: PieceId,
): SongPlace | 'archived' | 'trashed' | null {
  const archived = layout.archive.some((entry) =>
    entry.kind === 'song' ? entry.id === id : archivedSongs(entry).includes(id),
  )
  if (archived) return 'archived'
  return layout.trash.some((song) => song.id === id) ? 'trashed' : livePlaceIn(layout, id)
}

export const archivedSongs = (
  entry: Pick<Extract<ShelvedEntry, { kind: 'playlist' }>, 'playlist' | 'subplaylists'>,
): PieceId[] => [entry.playlist, ...entry.subplaylists].flatMap((playlist) => playlist.items)

export const playlistArchive = (
  layout: LibraryLayout,
  playlist: CollectionId,
): Extract<ShelvedEntry, { kind: 'song' }>[] =>
  layout.archive.filter(
    (entry): entry is Extract<ShelvedEntry, { kind: 'song' }> =>
      entry.kind === 'song' && entry.from.playlist === playlist,
  )
