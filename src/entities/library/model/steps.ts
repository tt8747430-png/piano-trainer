import { renameSong } from '@/entities/piece/@x/library'
import { isRecord, unchangedSave, withoutFields } from '@/shared/lib'
import { isMadeCollectionId } from './collection'

const SETLIST_ID = /^set-([1-9]\d*)$/

function folderOfSetlist(setlist: unknown): unknown {
  if (!isRecord(setlist) || typeof setlist.id !== 'string') return setlist
  const number = SETLIST_ID.exec(setlist.id)?.[1]
  if (number === undefined) return setlist
  return {
    id: `folder-${number}`,
    name: setlist.name,
    picture: 'music',
    paint: 'sand',
    songs: setlist.pieces,
  }
}

export function setlistsBecomeFolders(saved: unknown): unknown {
  if (!isRecord(saved)) return saved
  const { setlists, nextSetlist, ...rest } = saved
  return {
    ...rest,
    folders: Array.isArray(setlists) ? setlists.map(folderOfSetlist) : [],
    home: [],
    archive: [],
    nextFolder: nextSetlist,
  }
}

const SORTS_RENAMED: Readonly<Record<string, readonly [string, string]>> = {
  name: ['title', 'ascending'],
  recent: ['played', 'descending'],
}

export function sortsRenamed(saved: unknown): unknown {
  if (!isRecord(saved)) return saved
  const { sort, ...rest } = saved
  const renamed = typeof sort === 'string' ? SORTS_RENAMED[sort] : undefined
  return renamed ? { ...rest, sort: renamed[0], direction: renamed[1] } : rest
}

export function cardLooksGone(saved: unknown): unknown {
  if (!isRecord(saved)) return saved
  const { cardLooks: _cardLooks, ...rest } = saved
  return rest
}

const renamedSongs = (list: unknown): unknown =>
  Array.isArray(list)
    ? list.map((id: unknown) => (typeof id === 'string' ? renameSong(id) : id))
    : list

const renamedKeys = (record: unknown): unknown =>
  isRecord(record)
    ? Object.fromEntries(Object.entries(record).map(([id, value]) => [renameSong(id), value]))
    : record

const withSongs = (folder: unknown): unknown =>
  isRecord(folder) && folder.songs !== undefined
    ? { ...folder, songs: renamedSongs(folder.songs) }
    : folder

const withId = (entry: unknown): unknown =>
  isRecord(entry) && typeof entry.id === 'string' ? { ...entry, id: renameSong(entry.id) } : entry

function archived(entry: unknown): unknown {
  if (!isRecord(entry)) return entry
  if (entry.kind === 'song') return withId(entry)
  if (entry.kind !== 'folder') return entry
  const { folder, subfolders } = entry
  return {
    ...entry,
    folder: withSongs(folder),
    ...(Array.isArray(subfolders) ? { subfolders: subfolders.map(withSongs) } : {}),
  }
}

const mapped = (list: unknown, change: (each: unknown) => unknown): unknown =>
  Array.isArray(list) ? list.map(change) : list

export function personalSongIds(saved: unknown): unknown {
  if (!isRecord(saved)) return saved
  const { folders, home, favourites, archive, trash, songLooks, songDetails } = saved
  return {
    ...saved,
    ...(folders === undefined ? {} : { folders: mapped(folders, withSongs) }),
    ...(home === undefined ? {} : { home: renamedSongs(home) }),
    ...(favourites === undefined ? {} : { favourites: renamedSongs(favourites) }),
    ...(archive === undefined ? {} : { archive: mapped(archive, archived) }),
    ...(trash === undefined ? {} : { trash: mapped(trash, withId) }),
    ...(songLooks === undefined ? {} : { songLooks: renamedKeys(songLooks) }),
    ...(songDetails === undefined ? {} : { songDetails: renamedKeys(songDetails) }),
  }
}

function recordOfFolder(folder: unknown): unknown {
  if (!isRecord(folder)) return folder
  const { name, picture, paint, songs, ...rest } = folder
  if (!isMadeCollectionId(folder.id))
    return { id: folder.id, parent: folder.parent ?? null, items: songs }
  return {
    ...rest,
    kind: 'songs',
    name,
    look: { picture, paint },
    items: songs,
  }
}

function archivedRecords(entry: unknown): unknown {
  if (!isRecord(entry) || entry.kind !== 'folder') return entry
  const { folder, subfolders } = entry
  return {
    ...entry,
    folder: recordOfFolder(folder),
    ...(Array.isArray(subfolders) ? { subfolders: subfolders.map(recordOfFolder) } : {}),
  }
}

export function foldersBecomeCollections(saved: unknown): unknown {
  if (!isRecord(saved)) return saved
  const { folders, archive, ...rest } = saved
  const list = Array.isArray(folders) ? folders : []
  const ids = list.flatMap((folder: unknown) => (isRecord(folder) ? [folder.id] : []))
  return {
    ...rest,
    collections: list
      .filter((folder: unknown) => isRecord(folder) && isMadeCollectionId(folder.id))
      .map(recordOfFolder),
    placements: list
      .filter((folder: unknown) => isRecord(folder) && !isMadeCollectionId(folder.id))
      .map(recordOfFolder),
    folderOrder: ids,
    ...(archive === undefined ? {} : { archive: mapped(archive, archivedRecords) }),
  }
}

const placeRenamed = (place: unknown): unknown => {
  if (!isRecord(place)) return place
  const { folder, ...rest } = place
  return { ...rest, playlist: folder }
}

const fromRenamed = (entry: unknown): unknown =>
  isRecord(entry) && entry.from !== undefined ? { ...entry, from: placeRenamed(entry.from) } : entry

function archiveEntryRenamed(entry: unknown): unknown {
  if (!isRecord(entry) || entry.kind !== 'folder') return fromRenamed(entry)
  const { folder, subfolders, ...rest } = entry
  return { ...rest, kind: 'playlist', playlist: folder, subplaylists: subfolders }
}

export function playlistsRenamed(saved: unknown): unknown {
  if (!isRecord(saved)) return saved
  const { folderOrder, nextFolder, archive, trash, ...rest } = saved
  return {
    ...rest,
    playlistOrder: folderOrder,
    nextPlaylist: nextFolder,
    archive: mapped(archive, archiveEntryRenamed),
    trash: mapped(trash, fromRenamed),
  }
}

export const LIBRARY_STEPS = {
  1: setlistsBecomeFolders,
  2: unchangedSave,
  3: unchangedSave,
  4: unchangedSave,
  5: unchangedSave,
  6: sortsRenamed,
  7: unchangedSave,
  8: cardLooksGone,
  9: personalSongIds,
  10: foldersBecomeCollections,
  11: playlistsRenamed,
  12: withoutFields('nextPlaylist'),
} as const
