import { isRecord } from '@/shared/lib'
import { answered, committed } from '@/shared/lib/indexed-db'
import { contentKey, isContentKind, type ContentKind } from './content-kind'

export interface ContentItem {
  readonly kind: ContentKind
  readonly id: string
  readonly version: string
  readonly body: unknown
}

export interface CachedContent extends ContentItem {
  readonly over?: string | undefined
}

interface ContentChange {
  readonly put: readonly CachedContent[]
  readonly remove: readonly Omit<ContentItem, 'version' | 'body'>[]
}

export interface ContentCache {
  all(): Promise<readonly CachedContent[]>
  change(change: ContentChange): Promise<void>
}

export const isContentItem = (value: unknown): value is ContentItem =>
  isRecord(value) &&
  typeof value.kind === 'string' &&
  isContentKind(value.kind) &&
  typeof value.id === 'string' &&
  typeof value.version === 'string' &&
  'body' in value

const isCachedContent = (value: unknown): value is CachedContent =>
  isContentItem(value) &&
  (!('over' in value) || value.over === undefined || typeof value.over === 'string')

const DATABASE = 'pt-content'
const STORE = 'items'

function createMemoryContentCache(): ContentCache {
  const held = new Map<string, CachedContent>()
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
        return kept.filter(isCachedContent)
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
