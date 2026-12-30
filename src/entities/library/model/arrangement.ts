import type { CoverLook } from '@piano/ui/music'
import type { PieceId } from '@/entities/piece/@x/library'
import type { CatalogSongCollection } from './catalog'
import type { CollectionId } from './collection'
import type { LibraryState } from './store'
import { reachablePlaylists } from './tree'
import type { ArchiveEntry, ShelfRecord, SongPlace, TrashedSong } from './types'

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

export function arrangeLibrary(state: ShelfState, catalog: LibraryCatalog): LibraryLayout {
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
      (id) => (collectionOf.has(id) || kept.has(id)) && !placed.has(id) && Boolean(placed.add(id)),
    )
  const shelve = (record: ShelfRecord): Shelving[] => {
    if ('name' in record)
      return [
        {
          id: record.id,
          name: record.name,
          look: record.look,
          parent: record.parent,
          items: take(record.items),
        },
      ]
    const look = catalogLook.get(record.id)
    return look
      ? [{ id: record.id, name: '', look, parent: record.parent, items: take(record.items) }]
      : []
  }

  const trash = state.trash.filter((entry) => kept.has(entry.id) && take([entry.id]).length > 0)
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
    if (!playlist) return []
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

export function savedLayout(layout: LibraryLayout, catalog: LibraryCatalog): ShelfState {
  const fromCatalog = new Set(catalog.collections.map((collection) => collection.id))
  const recordOf = ({ id, name, look, parent, items }: ShelvedPlaylist): ShelfRecord =>
    fromCatalog.has(id) ? { id, parent, items } : { id, kind: 'songs', name, look, parent, items }
  const records = layout.playlists.map(recordOf)
  return {
    collections: records.flatMap((record) => ('name' in record ? [record] : [])),
    placements: records.flatMap((record) => ('name' in record ? [] : [record])),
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

export function placeIn(layout: LibraryLayout, id: PieceId): SongPlace | 'archived' | null {
  const atHome = layout.home.indexOf(id)
  if (atHome >= 0) return { playlist: null, index: atHome }
  for (const playlist of layout.playlists) {
    const index = playlist.items.indexOf(id)
    if (index >= 0) return { playlist: playlist.id, index }
  }
  const archived = layout.archive.some((entry) =>
    entry.kind === 'song' ? entry.id === id : archivedSongs(entry).includes(id),
  )
  return archived ? 'archived' : null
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
