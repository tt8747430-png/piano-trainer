import { isOneOf } from '@piano/ui/lib'
import { COVER_PAINTS, COVER_PICTURES, type CoverLook } from '@piano/ui/music'
import type { StoreApi } from 'zustand/vanilla'
import type { PieceId } from '@/entities/piece/@x/library'
import {
  createSavedStore,
  isRecord,
  listOf,
  recordOf,
  recordsOf,
  savedObject,
  unionById,
  type SavingOptions,
} from '@/shared/lib'
import { isBuiltInPlaylistId, isFolderId, readCollection, type CollectionId } from './collection'
import { LIBRARY_STEPS } from './steps'
import {
  playlistName,
  isOwnPlaylist,
  isPieceIdText,
  LIBRARY_SORTS,
  SORT_DIRECTIONS,
  DEFAULT_PLAYLIST_LOOK,
  type ArchiveEntry,
  type TrashedSong,
  type LibrarySort,
  type SortDirection,
  type Placement,
  type ShelfRecord,
  type SongCollection,
  type SongPlace,
} from './types'
import { isEmptyDetails, sanitiseSongDetails, type SongDetails } from './song-details'

export const LIBRARY_STORAGE_KEY = 'pt-library'
export const LIBRARY_VERSION = 14

export interface LibraryState {
  readonly collections: readonly SongCollection[]
  readonly placements: readonly Placement[]
  readonly playlistOrder: readonly CollectionId[]
  readonly home: readonly PieceId[]
  readonly favourites: readonly PieceId[]
  readonly archive: readonly ArchiveEntry[]
  readonly trash: readonly TrashedSong[]
  readonly sort: LibrarySort
  readonly direction: SortDirection
  readonly songLooks: Partial<Record<PieceId, CoverLook>>
  readonly songDetails: Partial<Record<PieceId, SongDetails>>
}

export type LibraryStore = StoreApi<LibraryState>

const INITIAL_LIBRARY: LibraryState = {
  collections: [],
  placements: [],
  playlistOrder: [],
  home: [],
  favourites: [],
  archive: [],
  trash: [],
  sort: 'played',
  direction: 'descending',
  songLooks: {},
  songDetails: {},
}

export const createLibraryStore = (saving: SavingOptions = {}): LibraryStore =>
  createSavedStore(
    {
      key: LIBRARY_STORAGE_KEY,
      version: LIBRARY_VERSION,
      initial: INITIAL_LIBRARY,
      read: readLibrary,
      steps: LIBRARY_STEPS,
      recover: { discardedBelow: 9, merge: mergeLibrary },
    },
    saving,
  )

export function songsIn(library: LibraryState): Set<PieceId> {
  const playlistSongs = (records: readonly ShelfRecord[]) =>
    records.flatMap((record) => record.items)
  return new Set([
    ...playlistSongs(library.collections),
    ...playlistSongs(library.placements),
    ...library.home,
    ...library.archive.flatMap((entry) =>
      entry.kind === 'song' ? [entry.id] : playlistSongs([entry.playlist, ...entry.subplaylists]),
    ),
    ...library.trash.map((song) => song.id),
  ])
}

function mergeLibrary(recovered: LibraryState, current: LibraryState): LibraryState {
  const placed = songsIn(current)
  const unplaced = (songs: readonly PieceId[]) => songs.filter((id) => !placed.has(id))
  const unplacedIn = <R extends ShelfRecord>(record: R): R => ({
    ...record,
    items: unplaced(record.items),
  })
  return readLibrary({
    ...current,
    collections: unionById(
      current.collections,
      recovered.collections.map(unplacedIn),
      (collection) => collection.id,
    ),
    placements: unionById(
      current.placements,
      recovered.placements.map(unplacedIn),
      (placement) => placement.id,
    ),
    playlistOrder: [...current.playlistOrder, ...recovered.playlistOrder],
    home: [...current.home, ...unplaced(recovered.home)],
    favourites: [...current.favourites, ...recovered.favourites],
    archive: [
      ...current.archive,
      ...recovered.archive.filter((entry) => entry.kind === 'playlist' || !placed.has(entry.id)),
    ],
    trash: [...current.trash, ...recovered.trash.filter((song) => !placed.has(song.id))],
    songLooks: { ...recovered.songLooks, ...current.songLooks },
    songDetails: { ...recovered.songDetails, ...current.songDetails },
  })
}

const isShelfId = (value: unknown): value is CollectionId =>
  isFolderId(value) || isBuiltInPlaylistId(value)
const isPicture = isOneOf(COVER_PICTURES)
const isPaint = isOneOf(COVER_PAINTS)
const isSort = isOneOf(LIBRARY_SORTS)
const isDirection = isOneOf(SORT_DIRECTIONS)

const songsOf = (saved: unknown, taken: Set<PieceId>): PieceId[] =>
  listOf(saved).filter(
    (id): id is PieceId => isPieceIdText(id) && !taken.has(id) && Boolean(taken.add(id)),
  )

const SONG_COLLECTION_RULES = {
  name: (value: unknown) => (typeof value === 'string' ? playlistName(value) : null),
  isItem: isPieceIdText,
  isParent: isShelfId,
}

function collectionOf(saved: unknown, taken: Set<PieceId>): SongCollection | null {
  const collection = readCollection(saved, 'songs', SONG_COLLECTION_RULES, taken)
  if (!collection) return null
  const look = isRecord(saved) && isRecord(saved.look) ? saved.look : {}
  return {
    ...collection,
    look: {
      picture: isPicture(look.picture) ? look.picture : DEFAULT_PLAYLIST_LOOK.picture,
      paint: isPaint(look.paint) ? look.paint : DEFAULT_PLAYLIST_LOOK.paint,
    },
  }
}

function placementOf(saved: unknown, taken: Set<PieceId>): Placement | null {
  if (!isRecord(saved) || !isBuiltInPlaylistId(saved.id)) return null
  const parent = isShelfId(saved.parent) && saved.parent !== saved.id ? saved.parent : null
  return { id: saved.id, parent, items: songsOf(saved.items, taken) }
}

const shelfRecordOf = (saved: unknown, taken: Set<PieceId>): ShelfRecord | null =>
  isRecord(saved) && isBuiltInPlaylistId(saved.id)
    ? placementOf(saved, taken)
    : collectionOf(saved, taken)

const indexOf = (value: unknown): number =>
  typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 ? value : 0

function placeOf(saved: unknown): SongPlace {
  const place = savedObject<SongPlace>(saved)
  return {
    playlist: isShelfId(place.playlist) ? place.playlist : null,
    index: indexOf(place.index),
  }
}

function songDetailsOf(saved: unknown): Partial<Record<PieceId, SongDetails>> {
  if (!isRecord(saved)) return {}
  const kept: Partial<Record<PieceId, SongDetails>> = {}
  for (const [id, value] of Object.entries(saved)) {
    const details = sanitiseSongDetails(value)
    if (isPieceIdText(id) && !isEmptyDetails(details)) kept[id] = details
  }
  return kept
}

function songLooksOf(saved: unknown): Partial<Record<PieceId, CoverLook>> {
  if (!isRecord(saved)) return {}
  const looks: Partial<Record<PieceId, CoverLook>> = {}
  for (const [id, look] of Object.entries(saved))
    if (isPieceIdText(id) && isRecord(look) && isPicture(look.picture) && isPaint(look.paint))
      looks[id] = { picture: look.picture, paint: look.paint }
  return looks
}

const timeOf = (value: unknown): number =>
  typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : 0

function shelvesOf(saved: Partial<Record<keyof LibraryState, unknown>>) {
  const songs = new Set<PieceId>()
  const archived = recordsOf(saved.archive)
  const trashed = recordsOf(saved.trash)
  const putAwayAlone = new Set<unknown>(
    [...archived.filter((entry) => entry.kind === 'song'), ...trashed].map(({ id }) => id),
  )
  const records = new Map<CollectionId, ShelfRecord>()
  const read = (value: unknown, into: CollectionId[]) => {
    const { id, items } = recordOf(value)
    const kept = isShelfId(id) ? records.get(id) : undefined
    if (kept) {
      const more = songsOf(
        listOf(items).filter((song) => !putAwayAlone.has(song)),
        songs,
      )
      records.set(kept.id, { ...kept, items: [...kept.items, ...more] })
      return
    }
    const record = shelfRecordOf(value, songs)
    if (!record) return
    records.set(record.id, record)
    into.push(record.id)
  }
  const live: CollectionId[] = []
  for (const value of [...listOf(saved.collections), ...listOf(saved.placements)]) read(value, live)
  const home = songsOf(saved.home, songs)
  const entries: (
    | Extract<ArchiveEntry, { kind: 'song' }>
    | { kind: 'playlist'; ids: CollectionId[]; index: number; at: number }
  )[] = []
  for (const entry of archived) {
    const at = timeOf(entry.at)
    if (entry.kind === 'song')
      for (const id of songsOf([entry.id], songs))
        entries.push({ kind: 'song', id, from: placeOf(entry.from), at })
    if (entry.kind !== 'playlist') continue
    const { id: head } = recordOf(entry.playlist)
    const holder = [
      live,
      ...entries.flatMap((each) => (each.kind === 'playlist' ? [each.ids] : [])),
    ].find((ids) => ids.some((id) => id === head))
    const ids = holder ?? []
    for (const value of [entry.playlist, ...listOf(entry.subplaylists)]) read(value, ids)
    if (!holder && ids.length > 0)
      entries.push({ kind: 'playlist', ids, index: indexOf(entry.index), at })
  }
  const recordsIn = (ids: readonly CollectionId[]) => ids.flatMap((id) => records.get(id) ?? [])
  return {
    records,
    live: recordsIn(live),
    home,
    archive: entries.flatMap((entry): ArchiveEntry[] => {
      if (entry.kind === 'song') return [entry]
      const { ids, ...rest } = entry
      const [playlist, ...subplaylists] = recordsIn(ids)
      return playlist ? [{ ...rest, playlist, subplaylists }] : []
    }),
    trash: trashed.flatMap(({ id, from, at }): TrashedSong[] =>
      songsOf([id], songs).map((song) => ({ id: song, from: placeOf(from), at: timeOf(at) })),
    ),
  }
}

export function readLibrary(persisted: unknown): LibraryState {
  const saved = savedObject<LibraryState>(persisted)
  const { records, live, home, archive, trash } = shelvesOf(saved)
  const playlistOrder = listOf(saved.playlistOrder).filter(
    (id, at, all): id is CollectionId => isShelfId(id) && records.has(id) && all.indexOf(id) === at,
  )
  return {
    collections: live.filter(isOwnPlaylist),
    placements: live.filter((record) => !isOwnPlaylist(record)),
    playlistOrder,
    home,
    favourites: songsOf(saved.favourites, new Set()),
    archive,
    trash,
    sort: isSort(saved.sort) ? saved.sort : INITIAL_LIBRARY.sort,
    direction: isDirection(saved.direction) ? saved.direction : INITIAL_LIBRARY.direction,
    songLooks: songLooksOf(saved.songLooks),
    songDetails: songDetailsOf(saved.songDetails),
  }
}
