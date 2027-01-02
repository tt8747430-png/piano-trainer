import {
  bundledContent,
  fetchContentUpdates,
  fetchedOver,
  keepContent,
  type ContentCache,
  type ContentRemote,
} from '@/shared/api/content'

export async function applyKeptContent(
  cache: ContentCache,
  report: (thrown: unknown, path: string) => void = () => undefined,
): Promise<number> {
  const items = (await cache.all()).filter(fetchedOver(bundledContent().version))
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
  let running = false
  let stopped = false
  const check = async () => {
    if (running || stopped) return
    running = true
    try {
      await fetchContentUpdates({ remote, cache, bundled: bundledContent().version })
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
