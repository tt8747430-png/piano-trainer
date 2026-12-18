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

export function personalIdsPerKind(saved: unknown): unknown {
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
} as const
