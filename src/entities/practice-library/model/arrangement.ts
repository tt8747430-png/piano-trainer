import {
  collectionHolding,
  isPersonalCollectionId,
  itemsMoved,
  type Collection,
  type PersonalCollectionId,
} from '@/entities/library/@x/practice-library'

export const ARRANGED_LIBRARIES = ['exercises', 'accompaniment', 'progressions'] as const
export type ArrangedLibrary = (typeof ARRANGED_LIBRARIES)[number]

export const ARRANGED_NAME_MAX = 60

export type PracticeCollection = Collection<ArrangedLibrary>

export interface Arrangement {
  readonly order: readonly string[]
  readonly placeNames: Readonly<Record<string, string>>
  readonly hiddenPlaces: readonly string[]
  readonly itemNames: Readonly<Record<string, string>>
  readonly hiddenItems: readonly string[]
}

const isPersonal = (collection: PracticeCollection) => isPersonalCollectionId(collection.id)

export const EMPTY_ARRANGEMENT: Arrangement = {
  order: [],
  placeNames: {},
  hiddenPlaces: [],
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
const omit = <V>(record: Readonly<Record<string, V>>, key: string): Record<string, V> =>
  Object.fromEntries(Object.entries(record).filter(([each]) => each !== key))

const arranged = (shelf: PracticeShelf, change: (arrangement: Arrangement) => Arrangement) => ({
  ...shelf,
  arrangement: change(shelf.arrangement),
})

export function renamePlace(shelf: PracticeShelf, place: string, name: string): PracticeShelf {
  const kept = arrangedName(name)
  if (isPersonalCollectionId(place))
    return kept
      ? {
          ...shelf,
          collections: shelf.collections.map((each) =>
            each.id === place ? { ...each, name: kept } : each,
          ),
        }
      : shelf
  return arranged(shelf, (arrangement) => ({
    ...arrangement,
    placeNames: kept
      ? { ...arrangement.placeNames, [place]: kept }
      : omit(arrangement.placeNames, place),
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

export function addFolder(
  shelf: PracticeShelf,
  id: PersonalCollectionId,
  name: string,
): PracticeShelf {
  const kept = arrangedName(name)
  if (!kept || shelf.collections.some((each) => each.id === id)) return shelf
  return {
    ...shelf,
    collections: [
      ...shelf.collections,
      { id, kind: shelf.library, name: kept, parent: null, items: [] },
    ],
  }
}

export function deleteFolder(shelf: PracticeShelf, id: PersonalCollectionId): PracticeShelf {
  return {
    ...arranged(shelf, (arrangement) => ({
      ...arrangement,
      order: without(arrangement.order, id),
      hiddenPlaces: without(arrangement.hiddenPlaces, id),
    })),
    collections: shelf.collections.filter((each) => each.id !== id),
  }
}

const holding = (shelf: PracticeShelf, place: string): PracticeCollection[] =>
  shelf.collections.some((each) => each.id === place)
    ? [...shelf.collections]
    : [...shelf.collections, { id: place, kind: shelf.library, name: '', parent: null, items: [] }]

const kept = (collections: readonly PracticeCollection[]): PracticeCollection[] =>
  collections.filter((each) => isPersonalCollectionId(each.id) || each.items.length > 0)

export const moveItem = (
  shelf: PracticeShelf,
  item: string,
  to: string,
  home: string,
): PracticeShelf => ({
  ...shelf,
  collections: kept(
    itemsMoved(
      to === home ? shelf.collections : holding(shelf, to),
      [item],
      to === home ? null : to,
    ),
  ),
})

export function renameItem(shelf: PracticeShelf, item: string, name: string): PracticeShelf {
  const kept = arrangedName(name)
  return arranged(shelf, (arrangement) => ({
    ...arrangement,
    itemNames: kept
      ? { ...arrangement.itemNames, [item]: kept }
      : omit(arrangement.itemNames, item),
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
): PracticeShelf => ({
  ...shelf,
  collections: holding(shelf, place).map((each) =>
    each.id === place ? { ...each, items: [...new Set(order)] } : each,
  ),
})

export interface CatalogPlace {
  readonly id: string
  readonly name: string
}

export interface ArrangedPlace {
  readonly id: string
  readonly name: string
  readonly builtIn: boolean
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
      builtIn: true,
      renamed: place.id in arrangement.placeNames,
      hidden: arrangement.hiddenPlaces.includes(place.id),
    })),
    ...collections.filter(isPersonal).map((folder) => ({
      id: folder.id,
      name: folder.name,
      builtIn: false,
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
}

export function arrangedItems<T extends CatalogItem>(
  items: readonly T[],
  places: readonly ArrangedPlace[],
  { arrangement, collections }: PracticeShelf,
): ArrangedItem<T>[] {
  const known = new Set(places.map((place) => place.id))
  const hiddenPlaces = new Set(places.filter((place) => place.hidden).map((place) => place.id))
  const arranged = items.map((item): ArrangedItem<T> => {
    const moved = collectionHolding(collections, item.id)?.id
    const group = moved !== undefined && known.has(moved) ? moved : item.group
    const name = arrangement.itemNames[item.id]
    return {
      ...item,
      group,
      home: item.group,
      keptName: item.name,
      name: name ?? item.name,
      renamed: name !== undefined,
      hidden: arrangement.hiddenItems.includes(item.id) || hiddenPlaces.has(group),
    }
  })
  const catalogAt = new Map(items.map((item, at) => [item.id, at]))
  const rank = (item: ArrangedItem<T>) => {
    const sequence = collections.find((each) => each.id === item.group)?.items ?? []
    const at = sequence.indexOf(item.id)
    return at < 0 ? sequence.length + (catalogAt.get(item.id) ?? 0) : at
  }
  const placeAt = new Map(places.map((place, at) => [place.id, at]))
  const placeRank = (item: ArrangedItem<T>) => placeAt.get(item.group) ?? places.length
  return arranged.toSorted((a, b) => placeRank(a) - placeRank(b) || rank(a) - rank(b))
}
