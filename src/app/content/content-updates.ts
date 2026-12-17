import {
  bundledContent,
  fetchContentUpdates,
  keepContent,
  type ContentCache,
  type ContentKind,
  type ContentRemote,
} from '@/shared/api/content'
import { tsVersions } from './ts-rows'

export async function applyKeptContent(
  cache: ContentCache,
  report: (thrown: unknown, path: string) => void = () => undefined,
): Promise<number> {
  const items = await cache.all()
  keepContent(items, ({ kind, id, field, problem }) =>
    report(
      new Error(`Content ${kind} ${id} is refused at ${field || 'the row'}: ${problem}`),
      `content/${kind}/${id}`,
    ),
  )
  return items.length
}

export function startContentUpdates({
  remote,
  cache,
  tabs = window,
  later = (run) => void setTimeout(run, 3000),
}: {
  remote: ContentRemote
  cache: ContentCache
  tabs?: EventTarget
  later?: (run: () => void) => void
}): () => void {
  let onTs: ((kind: ContentKind, id: string) => string | undefined) | null = null
  let running = false
  let stopped = false
  const check = async () => {
    if (running || stopped) return
    running = true
    try {
      onTs ??= tsVersions()
      const tsVersion = onTs
      const snapshot = bundledContent()
      const bundled = (kind: ContentKind, id: string) =>
        snapshot.version(kind, id) ?? tsVersion(kind, id)
      await fetchContentUpdates({ remote, cache, bundled })
    } finally {
      running = false
    }
  }
  const run = () => void check()
  later(run)
  tabs.addEventListener('online', run)
  return () => {
    stopped = true
    tabs.removeEventListener('online', run)
  }
}
