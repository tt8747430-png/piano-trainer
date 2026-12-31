import type { LocalText } from '@piano/ui/lib'
import type { CoverLook } from '@piano/ui/music'
import { isRecord } from '@/shared/lib'

const COLLECTION_KINDS = [
  'songs',
  'exercises',
  'accompaniment',
  'progressions',
  'voicings',
] as const
export type CollectionKind = (typeof COLLECTION_KINDS)[number]

export type CollectionId = string
export type FolderId = `folder-${number}`

export interface Collection<K extends CollectionKind = CollectionKind> {
  readonly id: CollectionId
  readonly kind: K
  readonly name: LocalText
  readonly look?: CoverLook
  readonly parent: CollectionId | null
  readonly items: readonly string[]
}

export interface SavedCollection<K extends CollectionKind = CollectionKind> {
  readonly id: CollectionId
  readonly kind: K
  readonly name: string
  readonly look?: CoverLook
  readonly parent: CollectionId | null
  readonly items: readonly string[]
}

const FOLDER_ID = /^folder-[1-9]\d*$/

export const isFolderId = (value: unknown): value is FolderId =>
  typeof value === 'string' && FOLDER_ID.test(value)

export const folderId = (number: number): FolderId => `folder-${number}`

export interface CollectionRules {
  readonly name: (value: unknown) => string | null
  readonly isItem: (value: unknown) => value is string
  readonly isParent?: (value: unknown) => value is CollectionId
  readonly most?: number
}

export function readCollection<K extends CollectionKind>(
  saved: unknown,
  kind: K,
  rules: CollectionRules,
  taken: Set<string>,
): SavedCollection<K> | null {
  if (!isRecord(saved) || saved.kind !== kind || !isFolderId(saved.id)) return null
  const name = rules.name(saved.name)
  if (name === null) return null
  const parent = rules.isParent?.(saved.parent) && saved.parent !== saved.id ? saved.parent : null
  const items = (Array.isArray(saved.items) ? saved.items : [])
    .filter(
      (item): item is string => rules.isItem(item) && !taken.has(item) && Boolean(taken.add(item)),
    )
    .slice(0, rules.most)
  return { id: saved.id, kind, name, parent, items }
}

export const collectionOf = <K extends CollectionKind>({
  name,
  ...saved
}: SavedCollection<K>): Collection<K> => ({ ...saved, name: { en: name, ru: name } })

export function itemsMoved<C extends SavedCollection>(
  collections: readonly C[],
  items: readonly string[],
  to: CollectionId | null,
): C[] {
  const moving = new Set(items)
  return collections.map((each) => {
    const kept = each.items.filter((item) => !moving.has(item))
    return each.id === to
      ? { ...each, items: [...kept, ...moving] }
      : kept.length === each.items.length
        ? each
        : { ...each, items: kept }
  })
}

export const collectionHolding = <C extends SavedCollection>(
  collections: readonly C[],
  item: string,
): C | undefined => collections.find((each) => each.items.includes(item))
