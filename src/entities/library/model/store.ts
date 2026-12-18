import type { StoreApi } from 'zustand/vanilla'
import { isSongCollectionId, songCollections, type PieceId } from '@/entities/piece/@x/library'
import {
  createSavedStore,
  isOneOf,
  isRecord,
  savedObject,
  unionById,
  type SavingOptions,
} from '@/shared/lib'
import {
  isPersonalCollectionId,
  nextCollectionNumber,
  readCollection,
  type CollectionId,
} from './collection'
import { LIBRARY_STEPS } from './steps'
import {
  FOLDER_PAINTS,
  FOLDER_PICTURES,
  folderName,
  isPieceIdText,
  LIBRARY_SORTS,
  SORT_DIRECTIONS,
  MOST_FOLDERS,
  MOST_PIECES,
  DEFAULT_FOLDER_LOOK,
  type ArchiveEntry,
  type TrashedSong,
  type FolderLook,
  type LibrarySort,
  type SortDirection,
  type SongCollection,
  type SongPlace,
} from './types'
import { isEmptyDetails, sanitiseSongDetails, type SongDetails } from './song-details'

export const LIBRARY_STORAGE_KEY = 'pt-library'
export const LIBRARY_VERSION = 11

export interface LibraryState {
  readonly collections: readonly SongCollection[]
  readonly home: readonly PieceId[]
  readonly favourites: readonly PieceId[]
  readonly archive: readonly ArchiveEntry[]
  readonly trash: readonly TrashedSong[]
  readonly sort: LibrarySort
  readonly direction: SortDirection
  readonly nextFolder: number
  readonly songLooks: Partial<Record<PieceId, FolderLook>>
  readonly songDetails: Partial<Record<PieceId, SongDetails>>
}

export type LibraryStore = StoreApi<LibraryState>

const INITIAL_LIBRARY: LibraryState = {
  collections: [],
  home: [],
  favourites: [],
  archive: [],
  trash: [],
  sort: 'played',
  direction: 'descending',
  nextFolder: 1,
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
  const folderSongs = (collections: readonly SongCollection[]) =>
    collections.flatMap((collection) => collection.items)
  return new Set([
    ...folderSongs(library.collections),
    ...library.home,
    ...library.archive.flatMap((entry) =>
      entry.kind === 'song' ? [entry.id] : folderSongs([entry.folder, ...entry.subfolders]),
    ),
    ...library.trash.map((song) => song.id),
  ])
}

function mergeLibrary(recovered: LibraryState, current: LibraryState): LibraryState {
  const placed = songsIn(current)
  const unplaced = (songs: readonly PieceId[]) => songs.filter((id) => !placed.has(id))
  const collections = recovered.collections.map((collection) => ({
    ...collection,
    items: unplaced(collection.items),
  }))
  return sanitize({
    ...current,
    collections: unionById(current.collections, collections, (collection) => collection.id),
    home: [...current.home, ...unplaced(recovered.home)],
    favourites: [...current.favourites, ...recovered.favourites],
    archive: [
      ...current.archive,
      ...recovered.archive.filter((entry) => entry.kind === 'folder' || !placed.has(entry.id)),
    ],
    trash: [...current.trash, ...recovered.trash.filter((song) => !placed.has(song.id))],
    nextFolder: Math.max(current.nextFolder, recovered.nextFolder),
    songLooks: { ...recovered.songLooks, ...current.songLooks },
    songDetails: { ...recovered.songDetails, ...current.songDetails },
  })
}

export const isFolderId = (value: unknown): value is CollectionId =>
  isPersonalCollectionId(value) || isSongCollectionId(value)
const isPicture = isOneOf(FOLDER_PICTURES)
const isPaint = isOneOf(FOLDER_PAINTS)
const isSort = isOneOf(LIBRARY_SORTS)
const isDirection = isOneOf(SORT_DIRECTIONS)

const songsOf = (saved: unknown, taken: Set<PieceId>): PieceId[] =>
  (Array.isArray(saved) ? saved : [])
    .filter((id): id is PieceId => isPieceIdText(id) && !taken.has(id) && Boolean(taken.add(id)))
    .slice(0, MOST_PIECES)

const SONG_COLLECTION_RULES = {
  isId: isFolderId,
  name: (value: unknown, id: CollectionId) => {
    const name = typeof value === 'string' ? folderName(value) : null
    return name ?? (isPersonalCollectionId(id) ? null : '')
  },
  isItem: isPieceIdText,
  most: MOST_PIECES,
}

function collectionOf(saved: unknown, taken: Set<PieceId>): SongCollection | null {
  const collection = readCollection(saved, 'songs', SONG_COLLECTION_RULES, taken)
  if (!collection) return null
  const look = isRecord(saved) && isRecord(saved.look) ? saved.look : {}
  const catalog =
    songCollections().find(({ id }) => id === collection.id)?.look ?? DEFAULT_FOLDER_LOOK
  return {
    ...collection,
    look: {
      picture: isPicture(look.picture) ? look.picture : catalog.picture,
      paint: isPaint(look.paint) ? look.paint : catalog.paint,
    },
  }
}

const indexOf = (value: unknown): number =>
  typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 ? value : 0

function placeOf(saved: unknown): SongPlace {
  const place = savedObject<SongPlace>(saved)
  return { folder: isFolderId(place.folder) ? place.folder : null, index: indexOf(place.index) }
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

function songLooksOf(saved: unknown): Partial<Record<PieceId, FolderLook>> {
  if (!isRecord(saved)) return {}
  const looks: Partial<Record<PieceId, FolderLook>> = {}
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
  const kept: SongCollection[] = []
  const once = (collection: SongCollection | null): collection is SongCollection =>
    collection !== null &&
    kept.length < MOST_FOLDERS &&
    !kept.some((each) => each.id === collection.id) &&
    kept.push(collection) > 0
  const collections = (Array.isArray(saved.collections) ? saved.collections : [])
    .map((value) => collectionOf(value, songs))
    .filter(once)
  const home = songsOf(saved.home, songs)
  const archive = (Array.isArray(saved.archive) ? saved.archive : []).flatMap(
    (value): ArchiveEntry[] => {
      if (!isRecord(value)) return []
      if (value.kind === 'song') {
        const [id] = songsOf([value.id], songs)
        return id ? [{ kind: 'song', id, from: placeOf(value.from), at: timeOf(value.at) }] : []
      }
      const folder = value.kind === 'folder' ? collectionOf(value.folder, songs) : null
      if (!once(folder)) return []
      const subfolders = (Array.isArray(value.subfolders) ? value.subfolders : [])
        .map((each) => collectionOf(each, songs))
        .filter(once)
      return [
        { kind: 'folder', folder, subfolders, index: indexOf(value.index), at: timeOf(value.at) },
      ]
    },
  )
  const trash = (Array.isArray(saved.trash) ? saved.trash : []).flatMap((value): TrashedSong[] => {
    if (!isRecord(value)) return []
    const [id] = songsOf([value.id], songs)
    return id ? [{ id, from: placeOf(value.from), at: timeOf(value.at) }] : []
  })
  return {
    collections,
    home,
    favourites: songsOf(saved.favourites, new Set()),
    archive: archive.slice(0, MOST_PIECES),
    trash: trash.slice(0, MOST_PIECES),
    sort: isSort(saved.sort) ? saved.sort : INITIAL_LIBRARY.sort,
    direction: isDirection(saved.direction) ? saved.direction : INITIAL_LIBRARY.direction,
    nextFolder: nextCollectionNumber(kept, saved.nextFolder),
    songLooks: songLooksOf(saved.songLooks),
    songDetails: songDetailsOf(saved.songDetails),
  }
}
