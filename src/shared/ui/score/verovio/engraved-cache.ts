export type EngravedCache = (key: string, draw: () => Promise<string[]>) => Promise<string[]>

export function engravedCache(most: number): EngravedCache {
  const kept = new Map<string, readonly string[]>()
  const drawing = new Map<string, Promise<string[]>>()
  let held = 0
  const sizeOf = (pages: readonly string[]) => pages.reduce((sum, page) => sum + page.length, 0)
  const keep = (key: string, pages: readonly string[]) => {
    kept.set(key, pages)
    held += sizeOf(pages)
    for (const [oldest, old] of kept) {
      if (held <= most || oldest === key) break
      kept.delete(oldest)
      held -= sizeOf(old)
    }
  }
  return (key, draw) => {
    const found = kept.get(key)
    if (found) {
      kept.delete(key)
      kept.set(key, found)
      return Promise.resolve([...found])
    }
    const pending = drawing.get(key)
    if (pending) return pending.then((pages) => [...pages])
    const made = draw().then(
      (pages) => {
        drawing.delete(key)
        keep(key, pages)
        return pages
      },
      (error: unknown) => {
        drawing.delete(key)
        throw error
      },
    )
    drawing.set(key, made)
    return made.then((pages) => [...pages])
  }
}
