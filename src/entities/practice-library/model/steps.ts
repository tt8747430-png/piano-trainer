import { renamePattern } from '@/entities/pattern/@x/practice-library'
import { renameProgression } from '@/entities/progression-library/@x/practice-library'
import { isRecord, unchangedSave, withoutFields } from '@/shared/lib'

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

const folderIdsOf = (arrangement: Record<string, unknown>): Set<string> =>
  new Set(
    (Array.isArray(arrangement.folders) ? arrangement.folders : []).flatMap((folder: unknown) =>
      isRecord(folder) && typeof folder.id === 'string' ? [folder.id] : [],
    ),
  )

function collectionsOf(library: string, arrangement: Record<string, unknown>): unknown[] {
  const placed = isRecord(arrangement.placed) ? arrangement.placed : {}
  const sequence = isRecord(arrangement.sequence) ? arrangement.sequence : {}
  const folders = Array.isArray(arrangement.folders) ? arrangement.folders : []
  return folders.flatMap((folder: unknown) => {
    if (!isRecord(folder) || typeof folder.id !== 'string') return []
    const id = folder.id
    const inFolder = Object.entries(placed).flatMap(([item, to]) => (to === id ? [item] : []))
    const ordered = stringsOf(sequence[id]).filter((item) => placed[item] === id)
    return [
      {
        id,
        kind: library,
        name: folder.name,
        parent: null,
        items: [...new Set([...ordered, ...inFolder])],
      },
    ]
  })
}

function viewStateOf(arrangement: Record<string, unknown>): Record<string, unknown> {
  const { folders: _folders, placed, sequence, ...rest } = arrangement
  const folders = folderIdsOf(arrangement)
  return {
    ...rest,
    ...(isRecord(placed)
      ? {
          placed: Object.fromEntries(
            Object.entries(placed).filter(([, to]) => typeof to !== 'string' || !folders.has(to)),
          ),
        }
      : {}),
    ...(isRecord(sequence)
      ? {
          sequence: Object.fromEntries(
            Object.entries(sequence).filter(([place]) => !folders.has(place)),
          ),
        }
      : {}),
  }
}

function foldersBecomeCollections(saved: unknown): unknown {
  if (!isRecord(saved) || !isRecord(saved.arrangements)) return saved
  const entries = Object.entries(saved.arrangements)
  return {
    ...saved,
    arrangements: Object.fromEntries(
      entries.map(([library, arrangement]) => [
        library,
        isRecord(arrangement) ? viewStateOf(arrangement) : arrangement,
      ]),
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
  5: foldersBecomeCollections,
  6: withoutFields('nextProgression', 'nextFolder'),
} as const
