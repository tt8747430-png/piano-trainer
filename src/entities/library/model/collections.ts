import type { CoverLook } from '@piano/ui/music'
import { createContext, use, useMemo, useSyncExternalStore } from 'react'
import { composeSources, unchanging, type ItemRepository, type ItemSource } from '@/shared/lib'
import {
  collectionOf,
  type Collection,
  type CollectionId,
  type CollectionKind,
  type SavedCollection,
} from './collection'

export interface CollectionEditing {
  readonly rename: (id: CollectionId, name: string) => boolean
  readonly setLook: (id: CollectionId, look: CoverLook) => boolean
  readonly remove: (id: CollectionId) => boolean
  readonly hold: (id: CollectionId, items: readonly string[]) => boolean
}

export interface CollectionDraft {
  readonly name: string
  readonly look?: CoverLook
  readonly parent?: CollectionId | null
  readonly items?: readonly string[]
}

export interface CollectionMaking {
  readonly create: (draft: CollectionDraft) => CollectionId | null
}

export type CollectionSource<K extends CollectionKind> = ItemSource<
  Collection<K>,
  CollectionEditing,
  CollectionMaking
>
export type Collections<K extends CollectionKind> = ItemRepository<
  Collection<K>,
  CollectionEditing,
  CollectionMaking
>
export type CollectionRepositories = { readonly [K in CollectionKind]: Collections<K> }

export const catalogCollectionSource = <K extends CollectionKind>(
  items: () => readonly Collection<K>[],
): CollectionSource<K> => ({ items, subscribe: unchanging })

export const composeCollections = <K extends CollectionKind>(
  sources: readonly CollectionSource<K>[],
): Collections<K> => composeSources(sources)

export function savedCollectionItems<K extends CollectionKind>(
  saved: () => readonly SavedCollection<K>[],
): () => readonly Collection<K>[] {
  let held: { saved: readonly SavedCollection<K>[]; items: readonly Collection<K>[] } | undefined
  return () => {
    const now = saved()
    if (held?.saved !== now) held = { saved: now, items: now.map(collectionOf) }
    return held.items
  }
}

export const CollectionsContext = createContext<CollectionRepositories | null>(null)
CollectionsContext.displayName = 'CollectionsRepositoryContext'

function useRepositoryOf<K extends CollectionKind>(kind: K): Collections<K> {
  const repositories = use(CollectionsContext)
  if (!repositories) throw new Error('Collections were read outside <CollectionsProvider>')
  return repositories[kind]
}

export function useCollections<K extends CollectionKind>(kind: K): Collections<K> {
  const repository = useRepositoryOf(kind)
  const items = useSyncExternalStore(repository.subscribe, repository.items)
  return useMemo(() => ({ ...repository, items: () => items }), [repository, items])
}

export function useCollectionEditing(
  kind: CollectionKind,
  id: CollectionId,
): CollectionEditing | undefined {
  const repository = useRepositoryOf(kind)
  return useSyncExternalStore(repository.subscribe, () => repository.editing(id))
}

export const useCollectionMaking = (kind: CollectionKind): CollectionMaking | undefined =>
  useRepositoryOf(kind).making
