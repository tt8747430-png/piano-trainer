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
import { LIBRARY_STEPS } from './steps'
import {
  FOLDER_PAINTS,
  FOLDER_PICTURES,
  folderName,
  isPersonalFolderId,
  isPieceIdText,
  LIBRARY_SORTS,
  SORT_DIRECTIONS,
  MOST_FOLDERS,
  MOST_PIECES,
  DEFAULT_FOLDER_LOOK,
  personalFolderNumber,
  type ArchiveEntry,
  type TrashedSong,
  type FolderId,
  type FolderLook,
  type LibrarySort,
  type SortDirection,
  type SavedFolder,
  type SongPlace,
} from './types'
import { isEmptyDetails, sanitiseSongDetails, type SongDetails } from './song-details'

export const LIBRARY_STORAGE_KEY = 'pt-library'
export const LIBRARY_VERSION = 10

export interface LibraryState {
  readonly folders: readonly SavedFolder[]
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
  folders: [],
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
  const folderSongs = (folders: readonly SavedFolder[]) => folders.flatMap((folder) => folder.songs)
  return new Set([
    ...folderSongs(library.folders),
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
  const folders = recovered.folders.map((folder) => ({ ...folder, songs: unplaced(folder.songs) }))
  return sanitize({
    ...current,
    folders: unionById(current.folders, folders, (folder) => folder.id),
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

export const isFolderId = (value: unknown): value is FolderId =>
  isPersonalFolderId(value) || isSongCollectionId(value)
const isPicture = isOneOf(FOLDER_PICTURES)
const isPaint = isOneOf(FOLDER_PAINTS)
const isSort = isOneOf(LIBRARY_SORTS)
const isDirection = isOneOf(SORT_DIRECTIONS)

const songsOf = (saved: unknown, taken: Set<PieceId>): PieceId[] =>
  (Array.isArray(saved) ? saved : [])
    .filter((id): id is PieceId => isPieceIdText(id) && !taken.has(id) && Boolean(taken.add(id)))
    .slice(0, MOST_PIECES)

function folderOf(saved: unknown, taken: Set<PieceId>): SavedFolder | null {
  if (!isRecord(saved) || !isFolderId(saved.id)) return null
  const parent = isFolderId(saved.parent) && saved.parent !== saved.id ? saved.parent : null
  const look = songCollections().find(({ id }) => id === saved.id)?.look ?? DEFAULT_FOLDER_LOOK
  const name = typeof saved.name === 'string' ? folderName(saved.name) : null
  if (!name && isPersonalFolderId(saved.id)) return null
  return {
    id: saved.id,
    parent,
    ...(name ? { name } : {}),
    picture: isPicture(saved.picture) ? saved.picture : look.picture,
    paint: isPaint(saved.paint) ? saved.paint : look.paint,
    songs: songsOf(saved.songs, taken),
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
  const folderIds = new Set<FolderId>()
  const once = (folder: SavedFolder | null): folder is SavedFolder =>
    folder !== null && !folderIds.has(folder.id) && folderIds.size < MOST_FOLDERS
      ? Boolean(folderIds.add(folder.id))
      : false
  const folders = (Array.isArray(saved.folders) ? saved.folders : [])
    .map((value) => folderOf(value, songs))
    .filter(once)
  const home = songsOf(saved.home, songs)
  const archive = (Array.isArray(saved.archive) ? saved.archive : []).flatMap(
    (value): ArchiveEntry[] => {
      if (!isRecord(value)) return []
      if (value.kind === 'song') {
        const [id] = songsOf([value.id], songs)
        return id ? [{ kind: 'song', id, from: placeOf(value.from), at: timeOf(value.at) }] : []
      }
      const folder = value.kind === 'folder' ? folderOf(value.folder, songs) : null
      if (!once(folder)) return []
      const subfolders = (Array.isArray(value.subfolders) ? value.subfolders : [])
        .map((each) => folderOf(each, songs))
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
  const past =
    Math.max(
      0,
      ...[...folderIds].filter(isPersonalFolderId).map((id) => personalFolderNumber(id)),
    ) + 1
  const next =
    typeof saved.nextFolder === 'number' && Number.isSafeInteger(saved.nextFolder)
      ? saved.nextFolder
      : 1
  return {
    folders,
    home,
    favourites: songsOf(saved.favourites, new Set()),
    archive: archive.slice(0, MOST_PIECES),
    trash: trash.slice(0, MOST_PIECES),
    sort: isSort(saved.sort) ? saved.sort : INITIAL_LIBRARY.sort,
    direction: isDirection(saved.direction) ? saved.direction : INITIAL_LIBRARY.direction,
    nextFolder: Math.max(next, past, 1),
    songLooks: songLooksOf(saved.songLooks),
    songDetails: songDetailsOf(saved.songDetails),
  }
}
