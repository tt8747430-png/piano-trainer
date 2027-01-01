import { PIANO_SAMPLES_CACHE, SAMPLE_MANIFEST, SAMPLE_SETS, SAMPLES_BASE } from './sample-files'
import { fetchParsed, type FetchJson } from './sample-loader'
import { parseManifest } from './sample-manifest'

type PianoSoundState =
  | { readonly state: 'reading' }
  | { readonly state: 'none' }
  | {
      readonly state: 'known'
      readonly kept: number
      readonly total: number
      readonly downloading: boolean
      readonly failed: boolean
    }

export interface PianoSound {
  current(): PianoSoundState
  subscribe(changed: () => void): () => void
  measure(): Promise<void>
  download(): Promise<void>
  remove(): Promise<void>
}

const browserCaches = (): CacheStorage | undefined =>
  typeof caches === 'undefined' ? undefined : caches

const fetchWhole = (url: string, signal: AbortSignal) => fetch(url, { signal })

export function createPianoSound({
  caches = browserCaches(),
  fetchJson = fetchParsed,
  fetchFile = fetchWhole,
}: {
  caches?: CacheStorage | undefined
  fetchJson?: FetchJson
  fetchFile?: (url: string, signal: AbortSignal) => Promise<Response>
} = {}): PianoSound {
  const folder = `${SAMPLES_BASE}${SAMPLE_SETS.piano}/`
  const listeners = new Set<() => void>()
  let state: PianoSoundState = { state: 'reading' }
  let running: AbortController | null = null

  const show = (next: PianoSoundState) => {
    state = next
    for (const changed of listeners) changed()
  }

  const read = async () => {
    if (!caches) return null
    const manifest = parseManifest(await fetchJson(`${folder}${SAMPLE_MANIFEST}`))
    if (!manifest) return null
    const cache = await caches.open(PIANO_SAMPLES_CACHE)
    const files = manifest.samples.map(({ file, bytes }) => ({ url: `${folder}${file}`, bytes }))
    const named = new Set(files.map(({ url }) => url))
    const held = new Set((await cache.keys()).map((request) => new URL(request.url).pathname))
    const replaced = [...held].filter((url) => !named.has(url))
    await Promise.all(replaced.map((url) => cache.delete(url)))
    const bytesOf = (some: typeof files) => some.reduce((sum, { bytes }) => sum + bytes, 0)
    return {
      cache,
      left: files.filter(({ url }) => !held.has(url)),
      kept: bytesOf(files.filter(({ url }) => held.has(url))),
      total: bytesOf(files),
    }
  }

  const measure = async () => {
    if (running) return
    const found = await read().catch(() => null)
    if (running) return
    show(
      found
        ? {
            state: 'known',
            kept: found.kept,
            total: found.total,
            downloading: false,
            failed: false,
          }
        : { state: 'none' },
    )
  }

  const fetched = async (cache: Cache, url: string, signal: AbortSignal): Promise<boolean> => {
    try {
      const response = await fetchFile(url, signal)
      if (!response.ok || signal.aborted) return false
      await cache.put(url, response)
      return true
    } catch {
      return false
    }
  }

  return {
    current: () => state,
    subscribe(changed) {
      listeners.add(changed)
      return () => listeners.delete(changed)
    },
    measure,
    async download() {
      if (running) return
      const run = new AbortController()
      running = run
      const found = await read().catch(() => null)
      if (!found && !run.signal.aborted && state.state === 'known')
        show({ ...state, downloading: false, failed: true })
      if (found && !run.signal.aborted) {
        const { cache, left, total } = found
        let { kept } = found
        let failed = false
        show({ state: 'known', kept, total, downloading: true, failed })
        for (const { url, bytes } of left) {
          const whole = await fetched(cache, url, run.signal)
          if (run.signal.aborted) return
          if (whole) kept += bytes
          else failed = true
          show({ state: 'known', kept, total, downloading: true, failed: false })
        }
        show({ state: 'known', kept, total, downloading: false, failed })
      }
      if (running === run) running = null
    },
    async remove() {
      running?.abort()
      running = null
      await caches?.delete(PIANO_SAMPLES_CACHE)
      await measure()
    },
  }
}

export const pianoSound = createPianoSound()
