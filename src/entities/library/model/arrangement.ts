import type { PieceId } from '@/entities/piece/@x/library'
import type { LibraryState } from './store'
import {
  isPersonalFolderId,
  type ArchiveEntry,
  type FolderId,
  type FolderLook,
  type SavedFolder,
  type SongPlace,
  type TrashedSong,
} from './types'
import { reachableFolders } from './tree'

export interface LibraryCatalog {
  readonly collections: readonly {
    readonly id: FolderId
    readonly look: FolderLook
    readonly songs: readonly PieceId[]
  }[]
  readonly personalSongs: readonly PieceId[]
}

export interface ShelvedFolder extends Omit<SavedFolder, 'songs'> {
  readonly builtIn: boolean
  readonly songs: readonly PieceId[]
}

interface Shelving extends ShelvedFolder {
  songs: PieceId[]
}

export type ShelvedEntry =
  | { readonly kind: 'song'; readonly id: PieceId; readonly from: SongPlace; readonly at: number }
  | {
      readonly kind: 'folder'
      readonly folder: ShelvedFolder
      readonly subfolders: readonly ShelvedFolder[]
      readonly index: number
      readonly at: number
    }

export interface LibraryLayout {
  readonly folders: readonly ShelvedFolder[]
  readonly home: readonly PieceId[]
  readonly archive: readonly ShelvedEntry[]
  readonly trash: readonly TrashedSong[]
}

export function arrangeLibrary(
  state: Pick<LibraryState, 'folders' | 'home' | 'archive' | 'trash'>,
  catalog: LibraryCatalog,
): LibraryLayout {
  const collectionOf = new Map<PieceId, FolderId>()
  for (const collection of catalog.collections)
    for (const song of collection.songs) collectionOf.set(song, collection.id)
  const own = new Set(catalog.personalSongs)
  const placed = new Set<PieceId>()
  const take = (songs: readonly PieceId[]): PieceId[] =>
    songs.filter(
      (id) => (collectionOf.has(id) || own.has(id)) && !placed.has(id) && Boolean(placed.add(id)),
    )
  const shelve = (folder: SavedFolder): Shelving => ({
    ...folder,
    builtIn: !isPersonalFolderId(folder.id),
    songs: take(folder.songs),
  })

  const trash = state.trash.filter((entry) => own.has(entry.id) && take([entry.id]).length > 0)
  const folders = reachableFolders(state.folders.map(shelve))
  const home = take(state.home)
  const archived: Shelving[] = []
  const archive = state.archive.flatMap((entry): ShelvedEntry[] => {
    if (entry.kind === 'song') return take([entry.id]).length > 0 ? [entry] : []
    const folder = shelve(entry.folder)
    const subfolders = reachableFolders([
      { ...folder, parent: null },
      ...entry.subfolders.map(shelve),
    ])
      .slice(1)
      .map((each) => (each.parent === null ? { ...each, parent: folder.id } : each))
    archived.push(folder, ...subfolders)
    return [{ ...entry, folder, subfolders }]
  })
  const held = new Set([...folders, ...archived].map((folder) => folder.id))
  for (const collection of catalog.collections)
    if (!held.has(collection.id))
      folders.push({
        id: collection.id,
        parent: null,
        ...collection.look,
        builtIn: true,
        songs: [],
      })

  const folderOf = new Map([...folders, ...archived].map((folder) => [folder.id, folder]))
  for (const collection of catalog.collections)
    for (const song of collection.songs)
      if (!placed.has(song)) {
        placed.add(song)
        folderOf.get(collection.id)?.songs.push(song)
      }
  home.push(...catalog.personalSongs.filter((id) => !placed.has(id)))
  return { folders, home, archive, trash }
}

const savedFolder = ({ builtIn: _, ...folder }: ShelvedFolder): SavedFolder => folder

export function savedLayout(
  layout: LibraryLayout,
): Pick<LibraryState, 'folders' | 'home' | 'archive' | 'trash'> {
  return {
    folders: layout.folders.map(savedFolder),
    home: layout.home,
    trash: layout.trash,
    archive: layout.archive.map((entry): ArchiveEntry =>
      entry.kind === 'song'
        ? entry
        : {
            ...entry,
            folder: savedFolder(entry.folder),
            subfolders: entry.subfolders.map(savedFolder),
          },
    ),
  }
}

export function placeIn(layout: LibraryLayout, id: PieceId): SongPlace | 'archived' | null {
  const atHome = layout.home.indexOf(id)
  if (atHome >= 0) return { folder: null, index: atHome }
  for (const folder of layout.folders) {
    const index = folder.songs.indexOf(id)
    if (index >= 0) return { folder: folder.id, index }
  }
  const archived = layout.archive.some((entry) =>
    entry.kind === 'song' ? entry.id === id : archivedSongs(entry).includes(id),
  )
  return archived ? 'archived' : null
}

export const archivedSongs = (
  entry: Pick<Extract<ShelvedEntry, { kind: 'folder' }>, 'folder' | 'subfolders'>,
): PieceId[] => [entry.folder, ...entry.subfolders].flatMap((folder) => folder.songs)

export const folderArchive = (
  layout: LibraryLayout,
  folder: FolderId,
): Extract<ShelvedEntry, { kind: 'song' }>[] =>
  layout.archive.filter(
    (entry): entry is Extract<ShelvedEntry, { kind: 'song' }> =>
      entry.kind === 'song' && entry.from.folder === folder,
  )
