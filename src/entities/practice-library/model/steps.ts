import { renamePattern } from '@/entities/pattern/@x/practice-library'
import { renameProgression } from '@/entities/progression-library/@x/practice-library'
import { isRecord, unchangedSave } from '@/shared/lib'

const bothLanguages = (value: unknown) =>
  typeof value === 'string' ? { en: value, ru: value } : value

type Rename = (id: string) => string

const PATTERN_ITEM = 'pattern:'

const renamePatternItem: Rename = (item) =>
  item.startsWith(PATTERN_ITEM)
    ? `${PATTERN_ITEM}${renamePattern(item.slice(PATTERN_ITEM.length))}`
    : item

const ITEM_RENAMES: Readonly<Record<string, Rename>> = {
  accompaniment: renamePatternItem,
  progressions: renameProgression,
}

const renamedList = (list: unknown, rename: Rename): unknown =>
  Array.isArray(list)
    ? list.map((each: unknown) => (typeof each === 'string' ? rename(each) : each))
    : list

const renamedKeys = (record: unknown, rename: Rename): unknown =>
  isRecord(record)
    ? Object.fromEntries(Object.entries(record).map(([key, value]) => [rename(key), value]))
    : record

const renamedValues = (record: unknown, rename: Rename): unknown =>
  isRecord(record)
    ? Object.fromEntries(
        Object.entries(record).map(([key, list]) => [key, renamedList(list, rename)]),
      )
    : record

function renamedArrangement(arrangement: unknown, rename: Rename): unknown {
  if (!isRecord(arrangement)) return arrangement
  const { placed, itemNames, hiddenItems, sequence } = arrangement
  return {
    ...arrangement,
    ...(placed === undefined ? {} : { placed: renamedKeys(placed, rename) }),
    ...(itemNames === undefined ? {} : { itemNames: renamedKeys(itemNames, rename) }),
    ...(hiddenItems === undefined ? {} : { hiddenItems: renamedList(hiddenItems, rename) }),
    ...(sequence === undefined ? {} : { sequence: renamedValues(sequence, rename) }),
  }
}

const perLibrary = (
  record: unknown,
  change: (value: unknown, rename: Rename) => unknown,
): unknown =>
  isRecord(record)
    ? Object.fromEntries(
        Object.entries(record).map(([library, value]) => {
          const rename = ITEM_RENAMES[library]
          return [library, rename ? change(value, rename) : value]
        }),
      )
    : record

function personalIdsPerKind(saved: unknown): unknown {
  if (!isRecord(saved)) return saved
  const { progressions, favourites, recent, arrangements } = saved
  return {
    ...saved,
    ...(Array.isArray(progressions)
      ? {
          progressions: progressions.map((progression: unknown) =>
            isRecord(progression) && typeof progression['id'] === 'string'
              ? { ...progression, id: renameProgression(progression['id']) }
              : progression,
          ),
        }
      : {}),
    ...(favourites === undefined ? {} : { favourites: perLibrary(favourites, renamedList) }),
    ...(recent === undefined ? {} : { recent: perLibrary(recent, renamedList) }),
    ...(arrangements === undefined
      ? {}
      : { arrangements: perLibrary(arrangements, renamedArrangement) }),
  }
}

const stringsOf = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((each): each is string => typeof each === 'string') : []

function collectionsOf(library: string, arrangement: Record<string, unknown>): unknown[] {
  const placed = isRecord(arrangement.placed) ? arrangement.placed : {}
  const sequence = isRecord(arrangement.sequence) ? arrangement.sequence : {}
  const folders = Array.isArray(arrangement.folders) ? arrangement.folders : []
  const placedIn = (place: string) =>
    Object.entries(placed).flatMap(([item, to]) => (to === place ? [item] : []))
  const itemsOf = (place: string, personal: boolean) => {
    const ordered = stringsOf(sequence[place]).filter(
      (item) => placed[item] === place || (!personal && placed[item] === undefined),
    )
    return [...new Set([...ordered, ...placedIn(place)])]
  }
  const personal = folders.flatMap((folder: unknown) =>
    isRecord(folder) && typeof folder.id === 'string'
      ? [
          {
            id: folder.id,
            kind: library,
            name: folder.name,
            parent: null,
            items: itemsOf(folder.id, true),
          },
        ]
      : [],
  )
  const personalIds = new Set(personal.map((each) => each.id))
  const catalog = [
    ...new Set([
      ...Object.keys(sequence),
      ...Object.values(placed).filter((to): to is string => typeof to === 'string'),
    ]),
  ]
    .filter((place) => !personalIds.has(place))
    .map((place) => ({
      id: place,
      kind: library,
      name: '',
      parent: null,
      items: itemsOf(place, false),
    }))
    .filter((each) => each.items.length > 0)
  return [...personal, ...catalog]
}

export function placesBecomeCollections(saved: unknown): unknown {
  if (!isRecord(saved) || !isRecord(saved.arrangements)) return saved
  const entries = Object.entries(saved.arrangements)
  return {
    ...saved,
    arrangements: Object.fromEntries(
      entries.map(([library, arrangement]) => {
        if (!isRecord(arrangement)) return [library, arrangement]
        const { folders: _folders, placed: _placed, sequence: _sequence, ...rest } = arrangement
        return [library, rest]
      }),
    ),
    collections: entries.flatMap(([library, arrangement]) =>
      isRecord(arrangement) ? collectionsOf(library, arrangement) : [],
    ),
  }
}

export const PRACTICE_LIBRARY_STEPS = {
  1: unchangedSave,
  2: unchangedSave,
  3: (saved: unknown): unknown => {
    if (!isRecord(saved)) return saved
    const { progressions, nextOwn, ...rest } = saved
    return {
      ...rest,
      progressions: Array.isArray(progressions)
        ? progressions.map((progression: unknown) =>
            isRecord(progression)
              ? { ...progression, name: bothLanguages(progression['name']) }
              : progression,
          )
        : progressions,
      nextProgression: nextOwn,
    }
  },
  4: personalIdsPerKind,
  5: placesBecomeCollections,
} as const
