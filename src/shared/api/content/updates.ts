import { contentKey, type ContentKind } from './content-kind'
import type { NetResult } from '../network'
import type { CachedContent, ContentCache, ContentItem } from './cache'

export interface ContentRemote {
  versions(): Promise<NetResult<readonly Omit<ContentItem, 'body'>[]>>
  bodies(kind: ContentKind, ids: readonly string[]): Promise<NetResult<readonly ContentItem[]>>
}

const BATCH = 50

type BundledVersion = (kind: ContentKind, id: string) => string | undefined

export const fetchedOver =
  (bundled: BundledVersion) =>
  ({ kind, id, over }: CachedContent): boolean =>
    over === bundled(kind, id)

export async function fetchContentUpdates({
  remote,
  cache,
  bundled,
}: {
  remote: ContentRemote
  cache: ContentCache
  bundled: BundledVersion
}): Promise<NetResult<void>> {
  const published = await remote.versions()
  if (!published.ok) return published
  const cached = await cache.all()
  const current = fetchedOver(bundled)
  const kept = new Map(cached.filter(current).map((item) => [contentKey(item.kind, item.id), item]))
  const listed = new Map(published.value.map((item) => [contentKey(item.kind, item.id), item]))

  const stale = cached.filter((item) => {
    const now = listed.get(contentKey(item.kind, item.id))
    return !current(item) || !now || now.version === bundled(item.kind, item.id)
  })

  const wanted = published.value.filter(
    ({ kind, id, version }) =>
      version !== bundled(kind, id) && version !== kept.get(contentKey(kind, id))?.version,
  )
  const brought: CachedContent[] = []
  for (const kind of new Set(wanted.map((item) => item.kind))) {
    const ids = wanted.filter((item) => item.kind === kind).map((item) => item.id)
    for (let i = 0; i < ids.length; i += BATCH) {
      const bodies = await remote.bodies(kind, ids.slice(i, i + BATCH))
      if (!bodies.ok) return bodies
      brought.push(...bodies.value.map((item) => ({ ...item, over: bundled(item.kind, item.id) })))
    }
  }
  if (stale.length > 0 || brought.length > 0) await cache.change({ put: brought, remove: stale })
  return { ok: true, value: undefined }
}
