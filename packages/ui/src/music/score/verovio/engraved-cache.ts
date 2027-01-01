type Draw = (wanted: () => boolean) => Promise<string[]>

type EngravedCache = (key: string, draw: Draw, signal?: AbortSignal) => Promise<string[]>

interface Drawing {
  readonly made: Promise<string[]>
  readonly askers: (AbortSignal | undefined)[]
}

export function engravedCache(most: number): EngravedCache {
  const kept = new Map<string, readonly string[]>()
  const drawing = new Map<string, Drawing>()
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
  return (key, draw, signal) => {
    const found = kept.get(key)
    if (found) {
      kept.delete(key)
      kept.set(key, found)
      return Promise.resolve([...found])
    }
    const pending = drawing.get(key)
    if (pending) {
      pending.askers.push(signal)
      return pending.made.then((pages) => [...pages])
    }
    const askers = [signal]
    const settle = () => {
      if (drawing.get(key)?.askers === askers) drawing.delete(key)
    }
    const wanted = () => {
      const still = askers.some((asker) => !asker?.aborted)
      if (!still) settle()
      return still
    }
    const made = draw(wanted).then(
      (pages) => {
        settle()
        keep(key, pages)
        return pages
      },
      (error: unknown) => {
        settle()
        throw error
      },
    )
    drawing.set(key, { made, askers })
    return made.then((pages) => [...pages])
  }
}
