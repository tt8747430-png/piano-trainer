import { readSharedSong, savedMusic, type SharedSong } from '@/entities/piece'
import { type AppPath, isRecord } from '@/shared/lib'

const FORMAT = 4
const PLACES_SHARED_FORMAT = 3
const ONE_LAYOUT_FORMAT = 2
const HALF_GRID_FORMAT = 1

const SHARED_SONG_PATH: AppPath = '/songs/shared'

export const songLinkPath = (data: string): string => `${SHARED_SONG_PATH}#${data}`

const streamOf = (bytes: Uint8Array<ArrayBuffer>) =>
  new ReadableStream<BufferSource>({
    start(controller) {
      controller.enqueue(bytes)
      controller.close()
    },
  })

const LINK_LIMIT = 64 * 1024
const SONG_LIMIT = 1024 * 1024

function toBase64Url(bytes: Uint8Array): string {
  let binary = ''
  for (let at = 0; at < bytes.length; at += 0x8000)
    binary += String.fromCharCode(...bytes.subarray(at, at + 0x8000))
  return btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '')
}

const fromBase64Url = (text: string) =>
  Uint8Array.from(atob(text.replaceAll('-', '+').replaceAll('_', '/')), (char) =>
    char.charCodeAt(0),
  )

export async function songLinkData(song: SharedSong): Promise<string | null> {
  const json = JSON.stringify({ v: FORMAT, t: song.title, m: savedMusic(song.music) })
  const bytes = new TextEncoder().encode(json)
  if (bytes.length > SONG_LIMIT) return null
  const deflated = streamOf(bytes).pipeThrough(new CompressionStream('deflate-raw'))
  const data = toBase64Url(new Uint8Array(await new Response(deflated).arrayBuffer()))
  return data.length > LINK_LIMIT ? null : data
}

async function textUpTo(stream: ReadableStream<Uint8Array>, limit: number): Promise<string | null> {
  const reader = stream.getReader()
  const chunks: Uint8Array[] = []
  let size = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    size += value.byteLength
    if (size > limit) {
      await reader.cancel()
      return null
    }
    chunks.push(value)
  }
  const whole = new Uint8Array(size)
  let at = 0
  for (const chunk of chunks) {
    whole.set(chunk, at)
    at += chunk.byteLength
  }
  return new TextDecoder().decode(whole)
}

export async function readSongLink(data: string): Promise<SharedSong | null> {
  if (data.length > LINK_LIMIT) return null
  try {
    const inflated = streamOf(fromBase64Url(data)).pipeThrough(
      new DecompressionStream('deflate-raw'),
    )
    const text = await textUpTo(inflated, SONG_LIMIT)
    if (text === null) return null
    const file: unknown = JSON.parse(text)
    if (
      !isRecord(file) ||
      (file.v !== FORMAT &&
        file.v !== PLACES_SHARED_FORMAT &&
        file.v !== ONE_LAYOUT_FORMAT &&
        file.v !== HALF_GRID_FORMAT)
    )
      return null
    const { t, m } = file
    return readSharedSong(typeof m === 'object' && m !== null ? { ...m, title: t } : null, {
      halfGrid: file.v === HALF_GRID_FORMAT,
      oneLayout: file.v === HALF_GRID_FORMAT || file.v === ONE_LAYOUT_FORMAT,
      placesShared: file.v !== FORMAT,
    })
  } catch {
    return null
  }
}
