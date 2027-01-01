import { isRecord } from '@/shared/lib'
import { answered, committed } from '@/shared/lib/indexed-db'
import { contentKey, isContentKind, type ContentKind } from './content-kind'

export interface ContentItem {
  readonly kind: ContentKind
  readonly id: string
  readonly version: string
  readonly body: unknown
}

interface ContentChange {
  readonly put: readonly ContentItem[]
  readonly remove: readonly Omit<ContentItem, 'version' | 'body'>[]
}

export interface ContentCache {
  all(): Promise<readonly ContentItem[]>
  change(change: ContentChange): Promise<void>
}

export const isContentItem = (value: unknown): value is ContentItem =>
  isRecord(value) &&
  typeof value.kind === 'string' &&
  isContentKind(value.kind) &&
  typeof value.id === 'string' &&
  typeof value.version === 'string' &&
  'body' in value

const DATABASE = 'pt-content'
const STORE = 'items'

function createMemoryContentCache(items: readonly ContentItem[] = []): ContentCache {
  const held = new Map(items.map((item) => [contentKey(item.kind, item.id), item]))
  return {
    all: async () => [...held.values()],
    change: async ({ put, remove }) => {
      for (const { kind, id } of remove) held.delete(contentKey(kind, id))
      for (const item of put) held.set(contentKey(item.kind, item.id), item)
    },
  }
}

function open(factory: IDBFactory): Promise<IDBDatabase> {
  const request = factory.open(DATABASE, 1)
  request.onupgradeneeded = () => {
    request.result.createObjectStore(STORE, { keyPath: ['kind', 'id'] })
  }
  return answered(request)
}

export function createBrowserContentCache(
  factory: IDBFactory | undefined = globalThis.indexedDB,
): ContentCache {
  if (!factory) return createMemoryContentCache()
  let opened: Promise<IDBDatabase> | null = null
  const database = () => (opened ??= open(factory))
  const settle = async <T>(run: () => Promise<T>, otherwise: T): Promise<T> => {
    try {
      return await run()
    } catch {
      return otherwise
    }
  }
  return {
    all: () =>
      settle(async () => {
        const store = (await database()).transaction(STORE).objectStore(STORE)
        const kept: unknown[] = await answered(store.getAll())
        return kept.filter(isContentItem)
      }, []),
    change: ({ put, remove }) =>
      settle(async () => {
        const transaction = (await database()).transaction(STORE, 'readwrite')
        const store = transaction.objectStore(STORE)
        for (const { kind, id } of remove) store.delete([kind, id])
        for (const item of put) store.put(item)
        await committed(transaction)
      }, undefined),
  }
}
