import type { PieceId } from '@/entities/piece/@x/library'
import type { LibraryState } from './store'
import { isCatalogCollection, type CollectionId } from './collection'
import { type ArchiveEntry, type SongCollection, type SongPlace, type TrashedSong } from './types'
import { reachableFolders } from './tree'

export interface LibraryCatalog {
  readonly collections: readonly SongCollection[]
  readonly keptSongs: readonly PieceId[]
}

export interface ShelvedFolder extends SongCollection {
  readonly builtIn: boolean
}

interface Shelving extends ShelvedFolder {
  items: PieceId[]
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
  state: Pick<LibraryState, 'collections' | 'home' | 'archive' | 'trash'>,
  catalog: LibraryCatalog,
): LibraryLayout {
  const collectionOf = new Map<PieceId, CollectionId>()
  for (const collection of catalog.collections)
    for (const song of collection.items) collectionOf.set(song, collection.id)
  const kept = new Set(catalog.keptSongs)
  const placed = new Set<PieceId>()
  const take = (songs: readonly PieceId[]): PieceId[] =>
    songs.filter(
      (id) => (collectionOf.has(id) || kept.has(id)) && !placed.has(id) && Boolean(placed.add(id)),
    )
  const shelve = (folder: SongCollection): Shelving => ({
    ...folder,
    builtIn: isCatalogCollection(folder),
    items: take(folder.items),
  })

  const trash = state.trash.filter((entry) => kept.has(entry.id) && take([entry.id]).length > 0)
  const folders = reachableFolders(state.collections.map(shelve))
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
        kind: 'songs',
        name: '',
        look: collection.look,
        parent: null,
        builtIn: true,
        items: [],
      })

  const folderOf = new Map([...folders, ...archived].map((folder) => [folder.id, folder]))
  for (const collection of catalog.collections)
    for (const song of collection.items)
      if (!placed.has(song)) {
        placed.add(song)
        folderOf.get(collection.id)?.items.push(song)
      }
  home.push(...catalog.keptSongs.filter((id) => !placed.has(id)))
  return { folders, home, archive, trash }
}

const savedFolder = ({ builtIn: _, ...folder }: ShelvedFolder): SongCollection => folder

export function savedLayout(
  layout: LibraryLayout,
): Pick<LibraryState, 'collections' | 'home' | 'archive' | 'trash'> {
  return {
    collections: layout.folders.map(savedFolder),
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
    const index = folder.items.indexOf(id)
    if (index >= 0) return { folder: folder.id, index }
  }
  const archived = layout.archive.some((entry) =>
    entry.kind === 'song' ? entry.id === id : archivedSongs(entry).includes(id),
  )
  return archived ? 'archived' : null
}

export const archivedSongs = (
  entry: Pick<Extract<ShelvedEntry, { kind: 'folder' }>, 'folder' | 'subfolders'>,
): PieceId[] => [entry.folder, ...entry.subfolders].flatMap((folder) => folder.items)

export const folderArchive = (
  layout: LibraryLayout,
  folder: CollectionId,
): Extract<ShelvedEntry, { kind: 'song' }>[] =>
  layout.archive.filter(
    (entry): entry is Extract<ShelvedEntry, { kind: 'song' }> =>
      entry.kind === 'song' && entry.from.folder === folder,
  )
