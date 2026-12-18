import type { PieceId } from '@/entities/piece/@x/library'
import type { CatalogSongCollection } from './catalog'
import type { CollectionId } from './collection'
import type { LibraryState } from './store'
import { reachableFolders } from './tree'
import type { ArchiveEntry, FolderLook, ShelfRecord, SongPlace, TrashedSong } from './types'

export interface LibraryCatalog {
  readonly collections: readonly CatalogSongCollection[]
  readonly keptSongs: readonly PieceId[]
}

export interface ShelvedFolder {
  readonly id: CollectionId
  readonly name: string
  readonly look: FolderLook
  readonly parent: CollectionId | null
  readonly items: readonly PieceId[]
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

type ShelfState = Pick<
  LibraryState,
  'collections' | 'placements' | 'folderOrder' | 'home' | 'archive' | 'trash'
>

export function arrangeLibrary(state: ShelfState, catalog: LibraryCatalog): LibraryLayout {
  const collectionOf = new Map<PieceId, CollectionId>()
  const catalogLook = new Map<CollectionId, FolderLook>()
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
    const at = state.folderOrder.indexOf(id)
    return at < 0 ? state.folderOrder.length : at
  }
  const folders = reachableFolders(
    [...state.collections, ...state.placements]
      .flatMap(shelve)
      .toSorted((a, b) => rank(a.id) - rank(b.id)),
  )
  const home = take(state.home)
  const archived: Shelving[] = []
  const archive = state.archive.flatMap((entry): ShelvedEntry[] => {
    if (entry.kind === 'song') return take([entry.id]).length > 0 ? [entry] : []
    const [folder] = shelve(entry.folder)
    if (!folder) return []
    const subfolders = reachableFolders([
      { ...folder, parent: null },
      ...entry.subfolders.flatMap(shelve),
    ])
      .slice(1)
      .map((each) => (each.parent === null ? { ...each, parent: folder.id } : each))
    archived.push(folder, ...subfolders)
    return [{ ...entry, folder, subfolders }]
  })
  const held = new Set([...folders, ...archived].map((folder) => folder.id))
  for (const collection of catalog.collections)
    if (!held.has(collection.id))
      folders.push({ id: collection.id, name: '', look: collection.look, parent: null, items: [] })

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

export function savedLayout(layout: LibraryLayout, catalog: LibraryCatalog): ShelfState {
  const fromCatalog = new Set(catalog.collections.map((collection) => collection.id))
  const recordOf = ({ id, name, look, parent, items }: ShelvedFolder): ShelfRecord =>
    fromCatalog.has(id) ? { id, parent, items } : { id, kind: 'songs', name, look, parent, items }
  const records = layout.folders.map(recordOf)
  return {
    collections: records.flatMap((record) => ('name' in record ? [record] : [])),
    placements: records.flatMap((record) => ('name' in record ? [] : [record])),
    folderOrder: layout.folders.map((folder) => folder.id),
    home: layout.home,
    trash: layout.trash,
    archive: layout.archive.map((entry): ArchiveEntry =>
      entry.kind === 'song'
        ? entry
        : {
            ...entry,
            folder: recordOf(entry.folder),
            subfolders: entry.subfolders.map(recordOf),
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
