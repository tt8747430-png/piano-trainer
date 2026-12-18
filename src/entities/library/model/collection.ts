import { isRecord } from '@/shared/lib'
import type { FolderLook } from './types'

export const COLLECTION_KINDS = [
  'songs',
  'exercises',
  'accompaniment',
  'progressions',
  'voicings',
] as const
export type CollectionKind = (typeof COLLECTION_KINDS)[number]

export type CollectionId = string
export type PersonalCollectionId = `folder-${number}`

export interface Collection<K extends CollectionKind = CollectionKind> {
  readonly id: CollectionId
  readonly kind: K
  readonly name: string
  readonly look?: FolderLook
  readonly parent: CollectionId | null
  readonly items: readonly string[]
}

const PERSONAL_COLLECTION_ID = /^folder-[1-9]\d*$/

export const isPersonalCollectionId = (value: unknown): value is PersonalCollectionId =>
  typeof value === 'string' && PERSONAL_COLLECTION_ID.test(value)
export const personalCollectionId = (number: number): PersonalCollectionId => `folder-${number}`
export const personalCollectionNumber = (id: PersonalCollectionId): number =>
  Number(id.slice('folder-'.length))

export const isCatalogCollection = (collection: Pick<Collection, 'id'>): boolean =>
  !isPersonalCollectionId(collection.id)

export const nextCollectionNumber = (
  collections: readonly Pick<Collection, 'id'>[],
  saved: unknown,
): number =>
  Math.max(
    typeof saved === 'number' && Number.isSafeInteger(saved) ? saved : 1,
    Math.max(
      0,
      ...collections.flatMap((each) =>
        isPersonalCollectionId(each.id) ? [personalCollectionNumber(each.id)] : [],
      ),
    ) + 1,
    1,
  )

export interface CollectionRules {
  readonly isId: (value: unknown) => value is CollectionId
  readonly name: (value: unknown, id: CollectionId) => string | null
  readonly isItem: (value: unknown) => value is string
  readonly most?: number
}

export function readCollection<K extends CollectionKind>(
  saved: unknown,
  kind: K,
  rules: CollectionRules,
  taken: Set<string>,
): Collection<K> | null {
  if (!isRecord(saved) || saved.kind !== kind || !rules.isId(saved.id)) return null
  const name = rules.name(saved.name, saved.id)
  if (name === null) return null
  const parent = rules.isId(saved.parent) && saved.parent !== saved.id ? saved.parent : null
  const items = (Array.isArray(saved.items) ? saved.items : [])
    .filter(
      (item): item is string => rules.isItem(item) && !taken.has(item) && Boolean(taken.add(item)),
    )
    .slice(0, rules.most)
  return { id: saved.id, kind, name, parent, items }
}

export function itemsMoved<C extends Collection>(
  collections: readonly C[],
  items: readonly string[],
  to: CollectionId | null,
): C[] {
  const moving = new Set(items)
  return collections.map((each) => {
    const kept = each.items.filter((item) => !moving.has(item))
    return each.id === to
      ? { ...each, items: [...kept, ...new Set(items)] }
      : kept.length === each.items.length
        ? each
        : { ...each, items: kept }
  })
}

export const collectionHolding = <C extends Collection>(
  collections: readonly C[],
  item: string,
): C | undefined => collections.find((each) => each.items.includes(item))
