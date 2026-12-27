import { isOneOf } from '@piano/ui/lib'
import { COVER_PAINTS, COVER_PICTURES, type CoverLook } from '@piano/ui/music'
import type { StoreApi } from 'zustand/vanilla'
import { isSongCollectionId, type PieceId } from '@/entities/piece/@x/library'
import {
  createSavedStore,
  isRecord,
  savedObject,
  unionById,
  type SavingOptions,
} from '@/shared/lib'
import {
  isMadeCollectionId,
  nextCollectionNumber,
  readCollection,
  type CollectionId,
} from './collection'
import { LIBRARY_STEPS } from './steps'
import {
  playlistName,
  isPieceIdText,
  LIBRARY_SORTS,
  SORT_DIRECTIONS,
  MOST_PLAYLISTS,
  MOST_PIECES,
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
export const LIBRARY_VERSION = 12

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
  readonly nextPlaylist: number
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
  nextPlaylist: 1,
  songLooks: {},
  songDetails: {},
}

export const createLibraryStore = (saving: SavingOptions = {}): LibraryStore =>
  createSavedStore(
    {
      key: LIBRARY_STORAGE_KEY,
      version: LIBRARY_VERSION,
      initial: INITIAL_LIBRARY,
      read: sanitize,
      steps: LIBRARY_STEPS,
      recover: { discardedBelow: 9, merge: mergeLibrary },
    },
    saving,
  )

function songsIn(library: LibraryState): Set<PieceId> {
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
  return sanitize({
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
    nextPlaylist: Math.max(current.nextPlaylist, recovered.nextPlaylist),
    songLooks: { ...recovered.songLooks, ...current.songLooks },
    songDetails: { ...recovered.songDetails, ...current.songDetails },
  })
}

const isShelfId = (value: unknown): value is CollectionId =>
  isMadeCollectionId(value) || isSongCollectionId(value)
const isPicture = isOneOf(COVER_PICTURES)
const isPaint = isOneOf(COVER_PAINTS)
const isSort = isOneOf(LIBRARY_SORTS)
const isDirection = isOneOf(SORT_DIRECTIONS)

const songsOf = (saved: unknown, taken: Set<PieceId>): PieceId[] =>
  (Array.isArray(saved) ? saved : [])
    .filter((id): id is PieceId => isPieceIdText(id) && !taken.has(id) && Boolean(taken.add(id)))
    .slice(0, MOST_PIECES)

const SONG_COLLECTION_RULES = {
  name: (value: unknown) => (typeof value === 'string' ? playlistName(value) : null),
  isItem: isPieceIdText,
  isParent: isShelfId,
  most: MOST_PIECES,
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
  if (!isRecord(saved) || !isSongCollectionId(saved.id)) return null
  const parent = isShelfId(saved.parent) && saved.parent !== saved.id ? saved.parent : null
  return { id: saved.id, parent, items: songsOf(saved.items, taken) }
}

const recordOf = (saved: unknown, taken: Set<PieceId>): ShelfRecord | null =>
  isRecord(saved) && isSongCollectionId(saved.id)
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

function sanitize(persisted: unknown): LibraryState {
  const saved = savedObject<LibraryState>(persisted)
  const songs = new Set<PieceId>()
  const kept: ShelfRecord[] = []
  const once = <R extends ShelfRecord>(record: R | null): record is R =>
    record !== null &&
    kept.length < MOST_PLAYLISTS &&
    !kept.some((each) => each.id === record.id) &&
    kept.push(record) > 0
  const collections = (Array.isArray(saved.collections) ? saved.collections : [])
    .map((value) => collectionOf(value, songs))
    .filter(once)
  const placements = (Array.isArray(saved.placements) ? saved.placements : [])
    .map((value) => placementOf(value, songs))
    .filter(once)
  const home = songsOf(saved.home, songs)
  const archive = (Array.isArray(saved.archive) ? saved.archive : []).flatMap(
    (value): ArchiveEntry[] => {
      if (!isRecord(value)) return []
      if (value.kind === 'song') {
        const [id] = songsOf([value.id], songs)
        return id ? [{ kind: 'song', id, from: placeOf(value.from), at: timeOf(value.at) }] : []
      }
      const playlist = value.kind === 'playlist' ? recordOf(value.playlist, songs) : null
      if (!once(playlist)) return []
      const subplaylists = (Array.isArray(value.subplaylists) ? value.subplaylists : [])
        .map((each) => recordOf(each, songs))
        .filter(once)
      return [
        {
          kind: 'playlist',
          playlist,
          subplaylists,
          index: indexOf(value.index),
          at: timeOf(value.at),
        },
      ]
    },
  )
  const trash = (Array.isArray(saved.trash) ? saved.trash : []).flatMap((value): TrashedSong[] => {
    if (!isRecord(value)) return []
    const [id] = songsOf([value.id], songs)
    return id ? [{ id, from: placeOf(value.from), at: timeOf(value.at) }] : []
  })
  const shelved = new Set(kept.map((record) => record.id))
  const playlistOrder = (Array.isArray(saved.playlistOrder) ? saved.playlistOrder : []).filter(
    (id, at, all): id is CollectionId => isShelfId(id) && shelved.has(id) && all.indexOf(id) === at,
  )
  return {
    collections,
    placements,
    playlistOrder,
    home,
    favourites: songsOf(saved.favourites, new Set()),
    archive: archive.slice(0, MOST_PIECES),
    trash: trash.slice(0, MOST_PIECES),
    sort: isSort(saved.sort) ? saved.sort : INITIAL_LIBRARY.sort,
    direction: isDirection(saved.direction) ? saved.direction : INITIAL_LIBRARY.direction,
    nextPlaylist: nextCollectionNumber(
      kept.filter((record) => isMadeCollectionId(record.id)),
      saved.nextPlaylist,
    ),
    songLooks: songLooksOf(saved.songLooks),
    songDetails: songDetailsOf(saved.songDetails),
  }
}
