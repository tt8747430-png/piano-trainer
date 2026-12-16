import { PIANO_SAMPLES_CACHE, SAMPLE_MANIFEST, SAMPLE_SETS, SAMPLES_BASE } from './sample-files'
import type { FetchJson } from './sample-loader'
import { parseManifest } from './sample-manifest'

interface PianoKept {
  readonly kept: number
  readonly total: number
}

export interface PianoDownload {
  measure(): Promise<PianoKept | null>
  download(progress: (kept: number) => void): Promise<boolean>
  remove(): Promise<void>
}

const browserCaches = (): CacheStorage | undefined =>
  typeof caches === 'undefined' ? undefined : caches

const fetchManifest: FetchJson = async (url) => {
  try {
    const response = await fetch(url)
    return response.ok ? await response.json() : null
  } catch {
    return null
  }
}

const fetchWhole = (url: string) => fetch(url)

export function createPianoDownload({
  caches = browserCaches(),
  fetchJson = fetchManifest,
  fetchFile = fetchWhole,
}: {
  caches?: CacheStorage | undefined
  fetchJson?: FetchJson
  fetchFile?: (url: string) => Promise<Response>
} = {}): PianoDownload {
  const folder = `${SAMPLES_BASE}${SAMPLE_SETS.piano}/`

  const read = async () => {
    if (!caches) return null
    const manifest = parseManifest(await fetchJson(`${folder}${SAMPLE_MANIFEST}`))
    if (!manifest) return null
    const cache = await caches.open(PIANO_SAMPLES_CACHE)
    const held = new Set((await cache.keys()).map((request) => new URL(request.url).pathname))
    const files = manifest.samples.map((sample) => ({
      url: `${folder}${sample.file}`,
      bytes: sample.bytes,
    }))
    return { cache, held, files }
  }

  const keptOf = (files: readonly { url: string; bytes: number }[], held: ReadonlySet<string>) => ({
    kept: files.filter((file) => held.has(file.url)).reduce((sum, file) => sum + file.bytes, 0),
    total: files.reduce((sum, file) => sum + file.bytes, 0),
  })

  return {
    async measure() {
      const found = await read()
      return found && keptOf(found.files, found.held)
    },
    async download(progress) {
      const found = await read()
      if (!found) return false
      const { cache, held, files } = found
      const { total, kept: before } = keptOf(files, held)
      let kept = before
      progress(total > 0 ? kept / total : 1)
      let whole = true
      for (const file of files) {
        if (held.has(file.url)) continue
        const response = await fetchFile(file.url).catch(() => null)
        const put = response?.ok
          ? await cache.put(file.url, response).then(
              () => true,
              () => false,
            )
          : false
        if (!put) {
          whole = false
          continue
        }
        kept += file.bytes
        progress(kept / total)
      }
      return whole
    },
    async remove() {
      await caches?.delete(PIANO_SAMPLES_CACHE)
    },
  }
}
