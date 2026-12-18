export const ARRANGED_LIBRARIES = ['exercises', 'accompaniment', 'progressions'] as const
export type ArrangedLibrary = (typeof ARRANGED_LIBRARIES)[number]

export type LibraryFolderId = `folder-${number}`

export const ARRANGED_NAME_MAX = 60

export interface LibraryFolder {
  readonly id: LibraryFolderId
  readonly name: string
}

export interface Arrangement {
  readonly order: readonly string[]
  readonly placeNames: Readonly<Record<string, string>>
  readonly hiddenPlaces: readonly string[]
  readonly folders: readonly LibraryFolder[]
  readonly placed: Readonly<Record<string, string>>
  readonly itemNames: Readonly<Record<string, string>>
  readonly hiddenItems: readonly string[]
  readonly sequence: Readonly<Record<string, readonly string[]>>
}

export const EMPTY_ARRANGEMENT: Arrangement = {
  order: [],
  placeNames: {},
  hiddenPlaces: [],
  folders: [],
  placed: {},
  itemNames: {},
  hiddenItems: [],
  sequence: {},
}

export const libraryFolderId = (number: number): LibraryFolderId => `folder-${number}`
export const isLibraryFolderId = (value: unknown): value is LibraryFolderId =>
  typeof value === 'string' && /^folder-[1-9]\d*$/.test(value)

export function arrangedName(name: string): string | null {
  const kept = name.trim()
  return kept.length > 0 && kept.length <= ARRANGED_NAME_MAX ? kept : null
}

const without = <T>(list: readonly T[], value: T): T[] => list.filter((each) => each !== value)
const omit = <V>(record: Readonly<Record<string, V>>, key: string): Record<string, V> =>
  Object.fromEntries(Object.entries(record).filter(([each]) => each !== key))

export function renamePlace(arrangement: Arrangement, place: string, name: string): Arrangement {
  const kept = arrangedName(name)
  const folder = arrangement.folders.find((each) => each.id === place)
  if (folder)
    return kept
      ? {
          ...arrangement,
          folders: arrangement.folders.map((each) =>
            each.id === place ? { ...each, name: kept } : each,
          ),
        }
      : arrangement
  return {
    ...arrangement,
    placeNames: kept
      ? { ...arrangement.placeNames, [place]: kept }
      : omit(arrangement.placeNames, place),
  }
}

export const setPlaceHidden = (
  arrangement: Arrangement,
  place: string,
  hidden: boolean,
): Arrangement => ({
  ...arrangement,
  hiddenPlaces: hidden
    ? [...without(arrangement.hiddenPlaces, place), place]
    : without(arrangement.hiddenPlaces, place),
})

export const orderPlaces = (arrangement: Arrangement, order: readonly string[]): Arrangement => ({
  ...arrangement,
  order: [...new Set(order)],
})

export function addFolder(
  arrangement: Arrangement,
  id: LibraryFolderId,
  name: string,
): Arrangement {
  const kept = arrangedName(name)
  if (!kept || arrangement.folders.some((each) => each.id === id)) return arrangement
  return { ...arrangement, folders: [...arrangement.folders, { id, name: kept }] }
}

export function deleteFolder(arrangement: Arrangement, id: LibraryFolderId): Arrangement {
  return {
    ...arrangement,
    folders: arrangement.folders.filter((each) => each.id !== id),
    order: without(arrangement.order, id),
    hiddenPlaces: without(arrangement.hiddenPlaces, id),
    placed: Object.fromEntries(Object.entries(arrangement.placed).filter(([, to]) => to !== id)),
    sequence: omit(arrangement.sequence, id),
  }
}

export const moveItem = (
  arrangement: Arrangement,
  item: string,
  to: string,
  home: string,
): Arrangement => ({
  ...arrangement,
  placed: to === home ? omit(arrangement.placed, item) : { ...arrangement.placed, [item]: to },
})

export function renameItem(arrangement: Arrangement, item: string, name: string): Arrangement {
  const kept = arrangedName(name)
  return {
    ...arrangement,
    itemNames: kept
      ? { ...arrangement.itemNames, [item]: kept }
      : omit(arrangement.itemNames, item),
  }
}

export const setItemHidden = (
  arrangement: Arrangement,
  item: string,
  hidden: boolean,
): Arrangement => ({
  ...arrangement,
  hiddenItems: hidden
    ? [...without(arrangement.hiddenItems, item), item]
    : without(arrangement.hiddenItems, item),
})

export const orderItems = (
  arrangement: Arrangement,
  place: string,
  order: readonly string[],
): Arrangement => ({
  ...arrangement,
  sequence: { ...arrangement.sequence, [place]: [...new Set(order)] },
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
  arrangement: Arrangement,
): ArrangedPlace[] {
  const all: ArrangedPlace[] = [
    ...catalog.map((place) => ({
      id: place.id,
      name: arrangement.placeNames[place.id] ?? place.name,
      builtIn: true,
      renamed: place.id in arrangement.placeNames,
      hidden: arrangement.hiddenPlaces.includes(place.id),
    })),
    ...arrangement.folders.map((folder) => ({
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
  arrangement: Arrangement,
): ArrangedItem<T>[] {
  const known = new Set(places.map((place) => place.id))
  const hiddenPlaces = new Set(places.filter((place) => place.hidden).map((place) => place.id))
  const arranged = items.map((item): ArrangedItem<T> => {
    const moved = arrangement.placed[item.id]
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
    const sequence = arrangement.sequence[item.group] ?? []
    const at = sequence.indexOf(item.id)
    return at < 0 ? sequence.length + (catalogAt.get(item.id) ?? 0) : at
  }
  const placeAt = new Map(places.map((place, at) => [place.id, at]))
  const placeRank = (item: ArrangedItem<T>) => placeAt.get(item.group) ?? places.length
  return arranged.toSorted((a, b) => placeRank(a) - placeRank(b) || rank(a) - rank(b))
}
