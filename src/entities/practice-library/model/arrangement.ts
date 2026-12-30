import {
  collectionHolding,
  itemsMoved,
  type CollectionId,
  type SavedCollection,
} from '@/entities/library/@x/practice-library'

export const ARRANGED_LIBRARIES = ['exercises', 'accompaniment', 'progressions'] as const
export type ArrangedLibrary = (typeof ARRANGED_LIBRARIES)[number]

export const ARRANGED_NAME_MAX = 60

export type PracticeCollection<K extends ArrangedLibrary = ArrangedLibrary> = SavedCollection<K>

export interface Arrangement {
  readonly order: readonly string[]
  readonly placeNames: Readonly<Record<string, string>>
  readonly hiddenPlaces: readonly string[]
  readonly placed: Readonly<Record<string, string>>
  readonly sequence: Readonly<Record<string, readonly string[]>>
  readonly itemNames: Readonly<Record<string, string>>
  readonly hiddenItems: readonly string[]
}

export const EMPTY_ARRANGEMENT: Arrangement = {
  order: [],
  placeNames: {},
  hiddenPlaces: [],
  placed: {},
  sequence: {},
  itemNames: {},
  hiddenItems: [],
}

export interface PracticeShelf {
  readonly library: ArrangedLibrary
  readonly arrangement: Arrangement
  readonly collections: readonly PracticeCollection[]
}

export const shelfOf = (
  library: ArrangedLibrary,
  arrangement: Arrangement,
  collections: readonly PracticeCollection[],
): PracticeShelf => ({
  library,
  arrangement,
  collections: collections.filter((each) => each.kind === library),
})

export function arrangedName(name: string): string | null {
  const kept = name.trim()
  return kept.length > 0 && kept.length <= ARRANGED_NAME_MAX ? kept : null
}

const without = <T>(list: readonly T[], value: T): T[] => list.filter((each) => each !== value)
const omit = <V>(record: Readonly<Record<string, V>>, keys: readonly string[]): Record<string, V> =>
  Object.fromEntries(Object.entries(record).filter(([each]) => !keys.includes(each)))

const arranged = (shelf: PracticeShelf, change: (arrangement: Arrangement) => Arrangement) => ({
  ...shelf,
  arrangement: change(shelf.arrangement),
})

const isFolder = (shelf: PracticeShelf, place: string) =>
  shelf.collections.some((each) => each.id === place)

export function renamePlace(shelf: PracticeShelf, place: string, name: string): PracticeShelf {
  const kept = arrangedName(name)
  return arranged(shelf, (arrangement) => ({
    ...arrangement,
    placeNames: kept
      ? { ...arrangement.placeNames, [place]: kept }
      : omit(arrangement.placeNames, [place]),
  }))
}

export const setPlaceHidden = (
  shelf: PracticeShelf,
  place: string,
  hidden: boolean,
): PracticeShelf =>
  arranged(shelf, (arrangement) => ({
    ...arrangement,
    hiddenPlaces: hidden
      ? [...without(arrangement.hiddenPlaces, place), place]
      : without(arrangement.hiddenPlaces, place),
  }))

export const orderPlaces = (shelf: PracticeShelf, order: readonly string[]): PracticeShelf =>
  arranged(shelf, (arrangement) => ({ ...arrangement, order: [...new Set(order)] }))

export function withFolder(
  shelf: PracticeShelf,
  id: CollectionId,
  name: string,
  items: readonly string[] = [],
): PracticeShelf {
  const kept = arrangedName(name)
  if (!kept || isFolder(shelf, id)) return shelf
  return holdItems(
    {
      ...shelf,
      collections: [
        ...shelf.collections,
        { id, kind: shelf.library, name: kept, parent: null, items: [] },
      ],
    },
    id,
    items,
  )
}

export function renameFolder(shelf: PracticeShelf, id: CollectionId, name: string): PracticeShelf {
  const kept = arrangedName(name)
  return kept
    ? {
        ...shelf,
        collections: shelf.collections.map((each) =>
          each.id === id ? { ...each, name: kept } : each,
        ),
      }
    : shelf
}

export const withoutFolder = (shelf: PracticeShelf, id: CollectionId): PracticeShelf => ({
  ...arranged(shelf, (arrangement) => ({
    ...arrangement,
    order: without(arrangement.order, id),
    hiddenPlaces: without(arrangement.hiddenPlaces, id),
  })),
  collections: shelf.collections.filter((each) => each.id !== id),
})

export function withFolderAgain(
  shelf: PracticeShelf,
  was: PracticeShelf,
  id: CollectionId,
): PracticeShelf {
  const at = was.collections.findIndex((each) => each.id === id)
  const folder = was.collections[at]
  if (!folder || isFolder(shelf, id)) return shelf
  const { order, hiddenPlaces } = was.arrangement
  const back = arranged(shelf, (arrangement) => ({
    ...arrangement,
    order: order.includes(id)
      ? arrangement.order.toSpliced(order.indexOf(id), 0, id)
      : arrangement.order,
    hiddenPlaces: hiddenPlaces.includes(id)
      ? [...arrangement.hiddenPlaces, id]
      : arrangement.hiddenPlaces,
  }))
  return holdItems(
    { ...back, collections: back.collections.toSpliced(at, 0, { ...folder, items: [] }) },
    id,
    folder.items,
  )
}

export const holdItems = (
  shelf: PracticeShelf,
  id: CollectionId,
  items: readonly string[],
): PracticeShelf =>
  isFolder(shelf, id)
    ? {
        ...arranged(shelf, (arrangement) => ({
          ...arrangement,
          placed: omit(arrangement.placed, items),
        })),
        collections: itemsMoved(shelf.collections, items, id),
      }
    : shelf

export function moveItem(
  shelf: PracticeShelf,
  item: string,
  to: string,
  home: string,
  at = Infinity,
): PracticeShelf {
  const out = { ...shelf, collections: itemsMoved(shelf.collections, [item], null) }
  const folder = out.collections.find((each) => each.id === to)
  if (folder) return orderItems(holdItems(out, to, [item]), to, folder.items.toSpliced(at, 0, item))
  return arranged(out, (arrangement) => ({
    ...arrangement,
    placed: to === home ? omit(arrangement.placed, [item]) : { ...arrangement.placed, [item]: to },
  }))
}

export function renameItem(shelf: PracticeShelf, item: string, name: string): PracticeShelf {
  const kept = arrangedName(name)
  return arranged(shelf, (arrangement) => ({
    ...arrangement,
    itemNames: kept
      ? { ...arrangement.itemNames, [item]: kept }
      : omit(arrangement.itemNames, [item]),
  }))
}

export const setItemHidden = (shelf: PracticeShelf, item: string, hidden: boolean): PracticeShelf =>
  arranged(shelf, (arrangement) => ({
    ...arrangement,
    hiddenItems: hidden
      ? [...without(arrangement.hiddenItems, item), item]
      : without(arrangement.hiddenItems, item),
  }))

export const orderItems = (
  shelf: PracticeShelf,
  place: string,
  order: readonly string[],
): PracticeShelf =>
  isFolder(shelf, place)
    ? {
        ...shelf,
        collections: shelf.collections.map((each) =>
          each.id === place ? { ...each, items: [...new Set(order)] } : each,
        ),
      }
    : arranged(shelf, (arrangement) => ({
        ...arrangement,
        sequence: { ...arrangement.sequence, [place]: [...new Set(order)] },
      }))

export interface CatalogPlace {
  readonly id: string
  readonly name: string
}

export interface ArrangedPlace {
  readonly id: string
  readonly name: string
  readonly renamed: boolean
  readonly hidden: boolean
}

export function arrangedPlaces(
  catalog: readonly CatalogPlace[],
  { arrangement, collections }: PracticeShelf,
): ArrangedPlace[] {
  const all: ArrangedPlace[] = [
    ...catalog.map((place) => ({
      id: place.id,
      name: arrangement.placeNames[place.id] ?? place.name,
      renamed: place.id in arrangement.placeNames,
      hidden: arrangement.hiddenPlaces.includes(place.id),
    })),
    ...collections.map((folder) => ({
      id: folder.id,
      name: folder.name,
      renamed: false,
      hidden: arrangement.hiddenPlaces.includes(folder.id),
    })),
  ]
  const rank = (id: string) => {
    const at = arrangement.order.indexOf(id)
    return at < 0 ? arrangement.order.length + all.findIndex((place) => place.id === id) : at
  }
  return all.toSorted((a, b) => rank(a.id) - rank(b.id))
}

export interface CatalogItem {
  readonly id: string
  readonly group: string
  readonly name: string
}

export type ArrangedItem<T extends CatalogItem> = T & {
  readonly home: string
  readonly keptName: string
  readonly renamed: boolean
  readonly hidden: boolean
  readonly hiddenPlace: ArrangedPlace | null
}

export function arrangedItems<T extends CatalogItem>(
  items: readonly T[],
  places: readonly ArrangedPlace[],
  { arrangement, collections }: PracticeShelf,
): ArrangedItem<T>[] {
  const known = new Set(places.map((place) => place.id))
  const arranged = items.map((item): ArrangedItem<T> => {
    const moved = collectionHolding(collections, item.id)?.id ?? arrangement.placed[item.id]
    const group = moved !== undefined && known.has(moved) ? moved : item.group
    const name = arrangement.itemNames[item.id]
    const hiddenPlace = places.find((place) => place.hidden && place.id === group) ?? null
    return {
      ...item,
      group,
      home: item.group,
      keptName: item.name,
      name: name ?? item.name,
      renamed: name !== undefined,
      hidden: arrangement.hiddenItems.includes(item.id),
      hiddenPlace,
    }
  })
  const catalogAt = new Map(items.map((item, at) => [item.id, at]))
  const rank = (item: ArrangedItem<T>) => {
    const sequence =
      collections.find((each) => each.id === item.group)?.items ??
      arrangement.sequence[item.group] ??
      []
    const at = sequence.indexOf(item.id)
    return at < 0 ? sequence.length + (catalogAt.get(item.id) ?? 0) : at
  }
  const placeAt = new Map(places.map((place, at) => [place.id, at]))
  const placeRank = (item: ArrangedItem<T>) => placeAt.get(item.group) ?? places.length
  return arranged.toSorted((a, b) => placeRank(a) - placeRank(b) || rank(a) - rank(b))
}
