const NAME = 'opening-pictures'
const PLACE = 'https://opening-pictures.local/'
const BETWEEN = '\n'

export interface KeptPictures {
  open(): Promise<void>
  empty(): boolean
  read(facts: string): string | undefined
  write(facts: string, picture: string): Promise<void>
}

export function keptPictures(storage: CacheStorage | undefined, drawnBy: string): KeptPictures {
  const name = `${NAME} ${drawnBy}`
  const pictures = new Map<string, string>()
  let opened: Promise<void> | undefined

  async function readAll(kept: CacheStorage) {
    for (const each of await kept.keys())
      if (each.startsWith(NAME) && each !== name) await kept.delete(each)
    const cache = await kept.open(name)
    const texts = await Promise.all((await cache.matchAll()).map((each) => each.text()))
    for (const text of texts) {
      const end = text.indexOf(BETWEEN)
      pictures.set(text.slice(0, end), text.slice(end + 1))
    }
  }

  return {
    open: () => (opened ??= storage ? readAll(storage).catch(() => undefined) : Promise.resolve()),
    empty: () => pictures.size === 0,
    read: (facts) => pictures.get(facts),
    async write(facts, picture) {
      pictures.set(facts, picture)
      const cache = await storage?.open(name)
      await cache?.put(PLACE + crypto.randomUUID(), new Response(facts + BETWEEN + picture))
    },
  }
}
