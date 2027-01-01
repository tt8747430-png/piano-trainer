import { parseManifest, type SampleManifest } from './sample-manifest'
import { SAMPLE_MANIFEST, SAMPLES_BASE } from './sample-files'

export type FetchBytes = (url: string) => Promise<ArrayBuffer | null>
export type FetchJson = (url: string) => Promise<unknown>

const fetchArrayBuffer: FetchBytes = async (url) => {
  if (typeof fetch !== 'function') return null
  try {
    const response = await fetch(url)
    return response.ok ? await response.arrayBuffer() : null
  } catch {
    return null
  }
}

export const fetchParsed: FetchJson = async (url) => {
  if (typeof fetch !== 'function') return null
  try {
    const response = await fetch(url)
    return response.ok ? await response.json() : null
  } catch {
    return null
  }
}

const DECODED_BUDGET = 80 * 1024 * 1024

const decodedBytes = (buffer: AudioBuffer) => buffer.length * buffer.numberOfChannels * 4

export interface SampleLoader {
  manifest(instrument: string): Promise<SampleManifest | null>
  urlOf(instrument: string, file: string): string
  buffer(url: string): AudioBuffer | null
  load(url: string): Promise<AudioBuffer | null>
  prefetch(urls: readonly string[]): Promise<void>
  decoded(): number
}

export function holdingSamples(loader: SampleLoader): SampleLoader {
  const held = new Map<string, AudioBuffer>()
  return {
    ...loader,
    buffer: (url) => held.get(url) ?? loader.buffer(url),
    async load(url) {
      const buffer = held.get(url) ?? (await loader.load(url))
      if (buffer) held.set(url, buffer)
      return buffer
    },
  }
}

export function createSampleLoader({
  context,
  fetchBytes = fetchArrayBuffer,
  fetchJson = fetchParsed,
  budget = DECODED_BUDGET,
  base = SAMPLES_BASE,
}: {
  context: Pick<BaseAudioContext, 'decodeAudioData'>
  fetchBytes?: FetchBytes
  fetchJson?: FetchJson
  budget?: number
  base?: string
}): SampleLoader {
  const buffers = new Map<string, AudioBuffer>()
  const loading = new Map<string, Promise<AudioBuffer | null>>()
  const manifests = new Map<string, Promise<SampleManifest | null>>()
  let bytes = 0

  const strike = (url: string, buffer: AudioBuffer) => {
    buffers.delete(url)
    buffers.set(url, buffer)
  }

  const fit = (keep: string) => {
    for (const [url, buffer] of buffers) {
      if (bytes <= budget) return
      if (url === keep) continue
      buffers.delete(url)
      bytes -= decodedBytes(buffer)
    }
  }

  const decode = async (url: string): Promise<AudioBuffer | null> => {
    const file = await fetchBytes(url)
    if (!file) return null
    try {
      const buffer = await context.decodeAudioData(file)
      strike(url, buffer)
      bytes += decodedBytes(buffer)
      fit(url)
      return buffer
    } catch {
      return null
    }
  }

  return {
    manifest(instrument) {
      const kept = manifests.get(instrument)
      if (kept) return kept
      const read = fetchJson(`${base}${instrument}/${SAMPLE_MANIFEST}`).then((json) => {
        const manifest = parseManifest(json)
        if (!manifest) manifests.delete(instrument)
        return manifest
      })
      manifests.set(instrument, read)
      return read
    },
    urlOf: (instrument, file) => `${base}${instrument}/${file}`,
    buffer(url) {
      const buffer = buffers.get(url)
      if (!buffer) return null
      strike(url, buffer)
      return buffer
    },
    load(url) {
      const buffer = buffers.get(url)
      if (buffer) return Promise.resolve(buffer)
      const pending = loading.get(url)
      if (pending) return pending
      const loaded = decode(url).finally(() => loading.delete(url))
      loading.set(url, loaded)
      return loaded
    },
    async prefetch(urls) {
      for (const url of urls) if (!buffers.has(url)) await fetchBytes(url)
    },
    decoded: () => bytes,
  }
}
