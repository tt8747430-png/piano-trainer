import type { StoreApi } from 'zustand/vanilla'
import {
  isPersonalProgressionId,
  personalProgression,
  personalProgressionId,
  personalProgressionNumber,
  type PersonalProgression,
  type PersonalProgressionId,
} from '@/entities/progression-library/@x/practice-library'
import { nextCollectionNumber, readCollection } from '@/entities/library/@x/practice-library'
import {
  createSavedStore,
  isRecord,
  savedObject,
  unionById,
  type SavingOptions,
} from '@/shared/lib'
import {
  ARRANGED_LIBRARIES,
  arrangedName,
  EMPTY_ARRANGEMENT,
  type ArrangedLibrary,
  type Arrangement,
  type PracticeCollection,
} from './arrangement'
import type { PracticeKind } from './types'
import { PRACTICE_LIBRARY_STEPS } from './steps'

export const PRACTICE_LIBRARY_STORAGE_KEY = 'pt-practice-library'
export const PRACTICE_LIBRARY_VERSION = 6

export interface PracticeLibraryState {
  readonly favourites: Readonly<Record<PracticeKind, readonly string[]>>
  readonly progressions: readonly PersonalProgression[]
  readonly nextProgression: number
  readonly arrangements: Readonly<Record<ArrangedLibrary, Arrangement>>
  readonly collections: readonly PracticeCollection[]
  readonly nextFolder: number
  readonly recent: Readonly<Record<ArrangedLibrary, readonly string[]>>
}

export const RECENT_MAX = 8

export type PracticeLibraryStore = StoreApi<PracticeLibraryState>

const INITIAL: PracticeLibraryState = {
  favourites: { exercises: [], progressions: [] },
  progressions: [],
  nextProgression: 1,
  arrangements: {
    exercises: EMPTY_ARRANGEMENT,
    accompaniment: EMPTY_ARRANGEMENT,
    progressions: EMPTY_ARRANGEMENT,
  },
  collections: [],
  nextFolder: 1,
  recent: { exercises: [], accompaniment: [], progressions: [] },
}

export const createPracticeLibraryStore = (saving: SavingOptions = {}): PracticeLibraryStore =>
  createSavedStore(
    {
      key: PRACTICE_LIBRARY_STORAGE_KEY,
      version: PRACTICE_LIBRARY_VERSION,
      initial: INITIAL,
      read: sanitize,
      steps: PRACTICE_LIBRARY_STEPS,
      recover: { discardedBelow: 3, merge: mergePracticeLibrary },
    },
    saving,
  )

function mergePracticeLibrary(
  recovered: PracticeLibraryState,
  current: PracticeLibraryState,
): PracticeLibraryState {
  const held = new Map(current.progressions.map((each) => [each.id, JSON.stringify(each)]))
  const renamed = new Map<string, PersonalProgressionId>()
  let next = Math.max(current.nextProgression, recovered.nextProgression)
  const progressions = recovered.progressions.flatMap((each): PersonalProgression[] => {
    const kept = held.get(each.id)
    if (kept === undefined) return [each]
    if (kept === JSON.stringify(each)) return []
    const id = personalProgressionId(next)
    next += 1
    renamed.set(each.id, id)
    return [{ ...each, id }]
  })
  const ids = (list: readonly string[]) => list.map((id) => renamed.get(id) ?? id)
  const together = (kept: readonly string[], recoveredIds: readonly string[]) => [
    ...new Set([...kept, ...ids(recoveredIds)]),
  ]
  const untouched = (library: ArrangedLibrary) =>
    JSON.stringify(current.arrangements[library]) === JSON.stringify(EMPTY_ARRANGEMENT) &&
    current.collections.every((each) => each.kind !== library)
  const from = (library: ArrangedLibrary) => (untouched(library) ? recovered : current)
  return sanitize({
    favourites: {
      exercises: together(current.favourites.exercises, recovered.favourites.exercises),
      progressions: together(current.favourites.progressions, recovered.favourites.progressions),
    },
    progressions: unionById(current.progressions, progressions, (each) => each.id),
    nextProgression: next,
    arrangements: Object.fromEntries(
      ARRANGED_LIBRARIES.map((library) => [library, from(library).arrangements[library]]),
    ),
    collections: ARRANGED_LIBRARIES.flatMap((library) =>
      from(library).collections.filter((each) => each.kind === library),
    ),
    nextFolder: Math.max(current.nextFolder, recovered.nextFolder),
    recent: Object.fromEntries(
      ARRANGED_LIBRARIES.map((library) => [
        library,
        together(current.recent[library], recovered.recent[library]).slice(0, RECENT_MAX),
      ]),
    ),
  })
}

const isItemId = (value: unknown): value is string =>
  typeof value === 'string' && /^[a-z0-9][a-z0-9:-]{0,95}$/i.test(value)

function sanitize(persisted: unknown): PracticeLibraryState {
  const saved = savedObject<PracticeLibraryState>(persisted)
  const seen = new Set<PersonalProgressionId>()
  const progressions = (Array.isArray(saved.progressions) ? saved.progressions : []).flatMap(
    (value) => {
      const progression = personalProgression(value)
      if (!progression || seen.has(progression.id)) return []
      seen.add(progression.id)
      return [progression]
    },
  )
  const favourites = isRecord(saved.favourites) ? saved.favourites : {}
  const listOf = (kind: PracticeKind): string[] => {
    const list = favourites[kind]
    if (!Array.isArray(list)) return []
    const kept = list.filter(
      (id): id is string =>
        isItemId(id) && (kind !== 'progressions' || !isPersonalProgressionId(id) || seen.has(id)),
    )
    return [...new Set(kept)]
  }
  const past = Math.max(0, ...progressions.map((each) => personalProgressionNumber(each.id))) + 1
  const next =
    typeof saved.nextProgression === 'number' && Number.isSafeInteger(saved.nextProgression)
      ? saved.nextProgression
      : 1
  const arrangements = isRecord(saved.arrangements) ? saved.arrangements : {}
  const collections = collectionsOf(saved.collections)
  const foldersOf = (library: ArrangedLibrary) =>
    new Set(collections.flatMap((each) => (each.kind === library ? [each.id] : [])))
  const kept: Record<ArrangedLibrary, Arrangement> = {
    exercises: arrangement(arrangements.exercises, foldersOf('exercises')),
    accompaniment: arrangement(arrangements.accompaniment, foldersOf('accompaniment')),
    progressions: arrangement(arrangements.progressions, foldersOf('progressions')),
  }
  const recent = isRecord(saved.recent) ? saved.recent : {}
  const recentOf = (library: ArrangedLibrary): string[] => ids(recent[library]).slice(0, RECENT_MAX)
  return {
    recent: {
      exercises: recentOf('exercises'),
      accompaniment: recentOf('accompaniment'),
      progressions: recentOf('progressions'),
    },
    favourites: { exercises: listOf('exercises'), progressions: listOf('progressions') },
    progressions,
    nextProgression: Math.max(next, past, 1),
    arrangements: kept,
    collections,
    nextFolder: nextCollectionNumber(collections, saved.nextFolder),
  }
}

const ids = (value: unknown): string[] =>
  Array.isArray(value) ? [...new Set(value.filter(isItemId))] : []

function names(value: unknown): Record<string, string> {
  if (!isRecord(value)) return {}
  return Object.fromEntries(
    Object.entries(value).flatMap(([id, name]) => {
      const kept = typeof name === 'string' ? arrangedName(name) : null
      return isItemId(id) && kept ? [[id, kept]] : []
    }),
  )
}

function arrangement(saved: unknown, folders: ReadonlySet<string>): Arrangement {
  if (!isRecord(saved)) return EMPTY_ARRANGEMENT
  const placed = isRecord(saved.placed)
    ? Object.fromEntries(
        Object.entries(saved.placed).filter(
          (entry): entry is [string, string] =>
            isItemId(entry[0]) && isItemId(entry[1]) && !folders.has(entry[1]),
        ),
      )
    : {}
  const sequence = isRecord(saved.sequence)
    ? Object.fromEntries(
        Object.entries(saved.sequence).flatMap(([place, order]) =>
          isItemId(place) && !folders.has(place) ? [[place, ids(order)]] : [],
        ),
      )
    : {}
  return {
    order: ids(saved.order),
    placeNames: names(saved.placeNames),
    hiddenPlaces: ids(saved.hiddenPlaces),
    placed,
    sequence,
    itemNames: names(saved.itemNames),
    hiddenItems: ids(saved.hiddenItems),
  }
}

function collectionsOf(saved: unknown): PracticeCollection[] {
  const list = Array.isArray(saved) ? saved : []
  return ARRANGED_LIBRARIES.flatMap((library) => {
    const taken = new Set<string>()
    const held = new Set<string>()
    return list.flatMap((value): PracticeCollection[] => {
      const collection = readCollection(
        value,
        library,
        {
          name: (name) => (typeof name === 'string' ? arrangedName(name) : null),
          isItem: isItemId,
        },
        taken,
      )
      if (!collection || held.has(collection.id)) return []
      held.add(collection.id)
      return [collection]
    })
  })
}
