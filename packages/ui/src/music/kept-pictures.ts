const NAME = 'opening-pictures'
const PLACE = 'https://opening-pictures.local/'
const BETWEEN = '\n'
const MOST = 500

interface KeptPictures {
  open(): Promise<void>
  empty(): boolean
  read(facts: string): string | undefined
  write(facts: string, picture: string): Promise<void>
}

interface KeptPicture {
  readonly picture: string
  readonly address: string
}

export function keptPictures(
  storage: CacheStorage | undefined,
  drawnBy: string,
  {
    most = MOST,
    onDropped,
  }: { readonly most?: number; readonly onDropped?: (facts: string) => void } = {},
): KeptPictures {
  const name = `${NAME} ${drawnBy}`
  const pictures = new Map<string, KeptPicture>()
  let opened: Promise<void> | undefined

  async function readAll(kept: CacheStorage) {
    for (const each of await kept.keys())
      if (each.startsWith(NAME) && each !== name) await kept.delete(each)
    const cache = await kept.open(name)
    const read = (await cache.keys()).map(async ({ url }) => ({
      address: url,
      text: (await (await cache.match(url))?.text()) ?? '',
    }))
    for (const { address, text } of await Promise.all(read)) {
      const end = text.indexOf(BETWEEN)
      pictures.set(text.slice(0, end), { picture: text.slice(end + 1), address })
    }
    await dropOldest(cache)
  }

  async function dropOldest(cache: Cache | undefined) {
    const dropped = [...pictures].slice(0, Math.max(0, pictures.size - most))
    for (const [facts] of dropped) {
      pictures.delete(facts)
      onDropped?.(facts)
    }
    await Promise.all(dropped.map(([, { address }]) => cache?.delete(address)))
  }

  return {
    open: () => (opened ??= storage ? readAll(storage).catch(() => undefined) : Promise.resolve()),
    empty: () => pictures.size === 0,
    read(facts) {
      const kept = pictures.get(facts)
      if (!kept) return undefined
      pictures.delete(facts)
      pictures.set(facts, kept)
      return kept.picture
    },
    async write(facts, picture) {
      const address = PLACE + crypto.randomUUID()
      pictures.set(facts, { picture, address })
      const cache = await storage?.open(name)
      await cache?.put(address, new Response(facts + BETWEEN + picture))
      await dropOldest(cache)
    },
  }
}
