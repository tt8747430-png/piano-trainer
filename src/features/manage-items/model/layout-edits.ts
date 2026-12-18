import {
  arrangeLibrary,
  canMoveFolder,
  childFolders,
  savedLayout,
  subtreeIds,
  withoutDescendants,
  type CollectionId,
  type LibraryCatalog,
  type LibraryLayout,
  type LibraryStore,
  type ShelvedEntry,
  type ShelvedFolder,
  type SongPlace,
} from '@/entities/library'
import type { PieceId } from '@/entities/piece'
import { mergeVisibleOrder } from '@/shared/lib'

const LAST = Number.MAX_SAFE_INTEGER

export interface Moved {
  readonly id: PieceId
  readonly from: SongPlace
}

export interface FolderMoved {
  readonly id: CollectionId
  readonly parent: CollectionId | null
  readonly index: number
}

export function editLibrary(
  store: LibraryStore,
  catalog: LibraryCatalog,
  change: (layout: LibraryLayout) => LibraryLayout,
): void {
  const layout = arrangeLibrary(store.getState(), catalog)
  store.setState(savedLayout(change(layout), catalog))
}

const insert = <T>(list: readonly T[], at: number, items: readonly T[]): T[] => [
  ...list.slice(0, at),
  ...items,
  ...list.slice(at),
]

const isLive = (layout: LibraryLayout, id: CollectionId | null): boolean =>
  id === null || layout.folders.some((folder) => folder.id === id)

function placeFolders(
  folders: readonly ShelvedFolder[],
  placing: readonly ShelvedFolder[],
  parent: CollectionId | null,
  index = LAST,
): ShelvedFolder[] {
  const moving = new Set(placing.map((folder) => folder.id))
  const rest = folders.filter((folder) => !moving.has(folder.id))
  const there = childFolders(rest, parent)
  const before = there[index]
  const last = there.at(-1)
  const at = before ? rest.indexOf(before) : last ? rest.indexOf(last) + 1 : rest.length
  return insert(
    rest,
    at,
    placing.map((folder) => ({ ...folder, parent })),
  )
}

function folderPlace(folders: readonly ShelvedFolder[], id: CollectionId): FolderMoved | null {
  const folder = folders.find((each) => each.id === id)
  if (!folder) return null
  return { id, parent: folder.parent, index: childFolders(folders, folder.parent).indexOf(folder) }
}

function without(layout: LibraryLayout, ids: ReadonlySet<PieceId>): LibraryLayout {
  const keep = (songs: readonly PieceId[]) => songs.filter((id) => !ids.has(id))
  return {
    trash: layout.trash.filter((entry) => !ids.has(entry.id)),
    folders: layout.folders.map((folder) => ({ ...folder, items: keep(folder.items) })),
    home: keep(layout.home),
    archive: layout.archive.flatMap((entry): ShelvedEntry[] => {
      if (entry.kind === 'song') return ids.has(entry.id) ? [] : [entry]
      return [
        {
          ...entry,
          folder: { ...entry.folder, items: keep(entry.folder.items) },
          subfolders: entry.subfolders.map((each) => ({ ...each, items: keep(each.items) })),
        },
      ]
    }),
  }
}

export function placesOf(layout: LibraryLayout, ids: readonly PieceId[]): Moved[] {
  const at = new Map<PieceId, SongPlace>()
  layout.home.forEach((id, index) => at.set(id, { folder: null, index }))
  for (const folder of layout.folders)
    folder.items.forEach((id, index) => at.set(id, { folder: folder.id, index }))
  return ids.flatMap((id) => {
    const from = at.get(id)
    return from ? [{ id, from }] : []
  })
}

export function moveSongs(
  layout: LibraryLayout,
  ids: readonly PieceId[],
  to: CollectionId | null,
): LibraryLayout {
  const moving = [...new Set(ids)]
  const rest = without(layout, new Set(moving))
  if (to === null) return { ...rest, home: [...rest.home, ...moving] }
  return {
    ...rest,
    folders: rest.folders.map((folder) =>
      folder.id === to ? { ...folder, items: [...folder.items, ...moving] } : folder,
    ),
  }
}

export function putBack(layout: LibraryLayout, moved: readonly Moved[]): LibraryLayout {
  const rest = without(layout, new Set(moved.map((each) => each.id)))
  const live = new Set(rest.folders.map((folder) => folder.id))
  const into = (folder: CollectionId | null, songs: readonly PieceId[]): PieceId[] =>
    moved
      .filter((each) => each.from.folder === folder && (folder === null || live.has(folder)))
      .toSorted((a, b) => a.from.index - b.from.index)
      .reduce<PieceId[]>(
        (list, each) => insert(list, Math.min(each.from.index, list.length), [each.id]),
        [...songs],
      )
  const homeless = moved
    .filter((each) => each.from.folder !== null && !live.has(each.from.folder))
    .map((each) => each.id)
  return {
    ...rest,
    folders: rest.folders.map((folder) => ({ ...folder, items: into(folder.id, folder.items) })),
    home: [...into(null, rest.home), ...homeless],
  }
}

export function folderPlacesOf(
  layout: LibraryLayout,
  ids: readonly CollectionId[],
  to: CollectionId | null,
): FolderMoved[] {
  if (!isLive(layout, to)) return []
  return withoutDescendants(layout.folders, ids)
    .filter((id) => canMoveFolder(layout.folders, id, to))
    .flatMap((id) => folderPlace(layout.folders, id) ?? [])
    .filter((place) => place.parent !== to)
}

export function moveFolders(
  layout: LibraryLayout,
  ids: readonly CollectionId[],
  to: CollectionId | null,
): LibraryLayout {
  const moving = new Set(folderPlacesOf(layout, ids, to).map((place) => place.id))
  const folders = layout.folders.filter((folder) => moving.has(folder.id))
  return folders.length > 0
    ? { ...layout, folders: placeFolders(layout.folders, folders, to) }
    : layout
}

export function putFoldersBack(
  layout: LibraryLayout,
  moved: readonly FolderMoved[],
): LibraryLayout {
  const folders = moved
    .toSorted((a, b) => a.index - b.index)
    .reduce<ShelvedFolder[]>(
      (list, place) => {
        const folder = list.find((each) => each.id === place.id)
        if (!folder) return list
        const kept = place.parent === null || list.some((each) => each.id === place.parent)
        const parent = kept && canMoveFolder(list, place.id, place.parent) ? place.parent : null
        return placeFolders(list, [folder], parent, parent === place.parent ? place.index : LAST)
      },
      [...layout.folders],
    )
  return { ...layout, folders }
}

export function archiveSongs(
  layout: LibraryLayout,
  ids: readonly PieceId[],
  at: number,
): LibraryLayout {
  const moved = placesOf(layout, ids)
  const rest = without(layout, new Set(moved.map((each) => each.id)))
  const entries = moved.map((each): ShelvedEntry => ({ kind: 'song', ...each, at }))
  return { ...rest, archive: [...entries, ...rest.archive] }
}

export function restoreSongs(layout: LibraryLayout, ids: readonly PieceId[]): LibraryLayout {
  const wanted = new Set(ids)
  const moved = layout.archive.flatMap((entry): Moved[] =>
    entry.kind === 'song'
      ? wanted.has(entry.id)
        ? [{ id: entry.id, from: entry.from }]
        : []
      : [entry.folder, ...entry.subfolders].flatMap((folder) =>
          folder.items
            .filter((id) => wanted.has(id))
            .map((id) => ({ id, from: { folder: folder.id, index: LAST } })),
        ),
  )
  return putBack(layout, moved)
}

export function trashSongs(
  layout: LibraryLayout,
  ids: readonly PieceId[],
  at: number,
): LibraryLayout {
  const wanted = new Set(ids)
  const archived = layout.archive.flatMap((entry): Moved[] =>
    entry.kind === 'song'
      ? wanted.has(entry.id)
        ? [{ id: entry.id, from: entry.from }]
        : []
      : [entry.folder, ...entry.subfolders].flatMap((folder) =>
          folder.items
            .filter((id) => wanted.has(id))
            .map((id) => ({ id, from: { folder: folder.id, index: LAST } })),
        ),
  )
  const moved = [...placesOf(layout, ids), ...archived]
  const rest = without(layout, new Set(moved.map((each) => each.id)))
  return { ...rest, trash: [...moved.map((each) => ({ ...each, at })), ...rest.trash] }
}

export const untrashSongs = (layout: LibraryLayout, ids: readonly PieceId[]): LibraryLayout =>
  putBack(
    layout,
    layout.trash.filter((entry) => ids.includes(entry.id)),
  )

export function archiveFolder(layout: LibraryLayout, id: CollectionId, at: number): LibraryLayout {
  const place = folderPlace(layout.folders, id)
  const folder = layout.folders.find((each) => each.id === id)
  if (!place || !folder) return layout
  const under = new Set(subtreeIds(layout.folders, id))
  const subfolders = layout.folders.filter((each) => each.id !== id && under.has(each.id))
  return {
    ...layout,
    folders: layout.folders.filter((each) => !under.has(each.id)),
    archive: [{ kind: 'folder', folder, subfolders, index: place.index, at }, ...layout.archive],
  }
}

export function restoreFolder(
  layout: LibraryLayout,
  id: CollectionId,
  exact = false,
): LibraryLayout {
  const entry = layout.archive.find((each) => each.kind === 'folder' && each.folder.id === id)
  if (entry?.kind !== 'folder') return layout
  const parent = isLive(layout, entry.folder.parent) ? entry.folder.parent : null
  const index = exact && parent === entry.folder.parent ? entry.index : LAST
  return {
    ...layout,
    folders: [...placeFolders(layout.folders, [entry.folder], parent, index), ...entry.subfolders],
    archive: layout.archive.filter((each) => each !== entry),
  }
}

export function addFolder(
  layout: LibraryLayout,
  folder: ShelvedFolder,
  songs: readonly PieceId[] = [],
): LibraryLayout {
  const rest = without(layout, new Set(songs))
  const made = { ...folder, items: [...new Set(songs)] }
  const parent = isLive(rest, folder.parent) ? folder.parent : null
  return { ...rest, folders: placeFolders(rest.folders, [made], parent) }
}

export function changeFolder(
  layout: LibraryLayout,
  id: CollectionId,
  change: (folder: ShelvedFolder) => ShelvedFolder,
): LibraryLayout {
  const each = (folder: ShelvedFolder) => (folder.id === id ? change(folder) : folder)
  return {
    ...layout,
    folders: layout.folders.map(each),
    archive: layout.archive.map((entry) =>
      entry.kind === 'folder'
        ? { ...entry, folder: each(entry.folder), subfolders: entry.subfolders.map(each) }
        : entry,
    ),
  }
}

export function dropFolder(
  layout: LibraryLayout,
  id: CollectionId,
  catalog: LibraryCatalog,
  at: number,
): LibraryLayout {
  const personal = new Set(catalog.keptSongs)
  const fromCatalog = new Set(catalog.collections.map((collection) => collection.id))
  const collectionOf = new Map(
    catalog.collections.flatMap((collection) =>
      collection.items.map((song) => [song, collection.id] as const),
    ),
  )
  const archivedAt = layout.archive.findIndex(
    (entry) => entry.kind === 'folder' && entry.folder.id === id,
  )
  const entry = layout.archive[archivedAt]
  const under = new Set(subtreeIds(layout.folders, id))
  const dropping =
    entry?.kind === 'folder'
      ? [entry.folder, ...entry.subfolders]
      : layout.folders.filter((folder) => under.has(folder.id))
  if (dropping.length === 0) return layout
  const personalSongs = dropping.flatMap((folder) =>
    folder.items.filter((song) => personal.has(song)),
  )
  const kept = dropping.flatMap((folder): ShelvedEntry[] => {
    const songs = folder.items.filter((song) => !personal.has(song))
    if (fromCatalog.has(folder.id))
      return [
        {
          kind: 'folder',
          folder: { ...folder, parent: null, items: songs },
          subfolders: [],
          index: LAST,
          at,
        },
      ]
    return songs.map((song) => ({
      kind: 'song',
      id: song,
      from: { folder: collectionOf.get(song) ?? null, index: LAST },
      at,
    }))
  })
  const gone = new Set(dropping.map((folder) => folder.id))
  const rest = without(layout, new Set(personalSongs))
  const archive = rest.archive.filter((each) => each.kind !== 'folder' || !gone.has(each.folder.id))
  const trashed = personalSongs.map((song) => ({
    id: song,
    from: { folder: null, index: LAST },
    at,
  }))
  return {
    ...rest,
    folders: rest.folders.filter((folder) => !gone.has(folder.id)),
    archive: insert(archive, entry ? archivedAt : 0, kept),
    trash: [...trashed, ...rest.trash],
  }
}

export const dropSongs = (layout: LibraryLayout, ids: readonly PieceId[]): LibraryLayout =>
  without(layout, new Set(ids))

export function orderFolders(layout: LibraryLayout, order: readonly CollectionId[]): LibraryLayout {
  const byId = new Map(layout.folders.map((folder) => [folder.id, folder]))
  const ids = mergeVisibleOrder(
    layout.folders.map((folder) => folder.id),
    order,
  )
  return { ...layout, folders: ids.flatMap((id) => byId.get(id) ?? []) }
}

export function orderSongs(
  layout: LibraryLayout,
  folder: CollectionId | null,
  order: readonly PieceId[],
): LibraryLayout {
  if (folder === null) return { ...layout, home: mergeVisibleOrder(layout.home, order) }
  return changeFolder(layout, folder, (each) => ({
    ...each,
    items: mergeVisibleOrder(each.items, order),
  }))
}
