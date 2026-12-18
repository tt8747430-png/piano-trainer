import { createContext, use, useMemo, useSyncExternalStore, type ReactNode } from 'react'
import type { Identified, ItemRepository } from './item-sources'

export function createRepositoryContext<Item extends Identified, Editing, Making = never>(
  name: string,
) {
  type Repository = ItemRepository<Item, Editing, Making>
  const Context = createContext<Repository | null>(null)
  Context.displayName = `${name}RepositoryContext`

  function Provider({ repository, children }: { repository: Repository; children: ReactNode }) {
    return <Context value={repository}>{children}</Context>
  }

  function useRepository(): Repository {
    const repository = use(Context)
    if (!repository) throw new Error(`${name} were read outside <${name}Provider>`)
    const items = useSyncExternalStore(repository.subscribe, repository.items)
    return useMemo(() => ({ ...repository, items: () => items }), [repository, items])
  }

  function useItems(): readonly Item[] {
    const repository = useRepository()
    return useSyncExternalStore(repository.subscribe, repository.items)
  }

  function useEditableItems(): readonly Item[] {
    const repository = useRepository()
    const items = useItems()
    return useMemo(
      () => items.filter((item) => repository.editing(item.id) !== undefined),
      [items, repository],
    )
  }

  function useItem(id: string): Item | undefined {
    const repository = useRepository()
    return useSyncExternalStore(repository.subscribe, () => repository.item(id))
  }

  function useEditing(id: string): Editing | undefined {
    const repository = useRepository()
    return useSyncExternalStore(repository.subscribe, () => repository.editing(id))
  }

  function useMaking(): Making | undefined {
    return useRepository().making
  }

  return { Provider, useRepository, useItems, useEditableItems, useItem, useEditing, useMaking }
}
