import { CENTRAL_FILE, DEFLATED, END_OF_DIRECTORY, LOCAL_FILE, STORED, writeZip } from '../zip'
import { decodeXml, childAt, childrenOf, parseXml, XmlError } from './xml'

import { FILE_FORMATS, fileNamed } from '../file-format'

const CONTAINER = 'META-INF/container.xml'

export class MxlError extends Error {
  override readonly name = 'MxlError'
}

export class MxlTooLargeError extends Error {
  override readonly name = 'MxlTooLargeError'
}

const MOST_UNPACKED_BYTES = 200 * 1024 * 1024

export interface UnpackingRoom {
  left: number
}

export const unpackingRoom = (left = MOST_UNPACKED_BYTES): UnpackingRoom => ({ left })

const take = (room: UnpackingRoom, bytes: number) => {
  room.left -= bytes
  if (room.left < 0) throw new MxlTooLargeError('The archive unpacks to more than a song holds')
}

export const isZip = (bytes: Uint8Array): boolean =>
  bytes.length >= 4 &&
  new DataView(bytes.buffer, bytes.byteOffset).getUint32(0, true) === LOCAL_FILE

interface Entry {
  readonly name: string
  readonly method: number
  readonly size: number
  readonly local: number
}

function entriesOf(bytes: Uint8Array): Entry[] {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  let end = -1
  for (let at = bytes.length - 22; at >= Math.max(0, bytes.length - 22 - 0xffff); at -= 1) {
    if (view.getUint32(at, true) === END_OF_DIRECTORY) {
      end = at
      break
    }
  }
  if (end < 0) throw new MxlError('The archive has no ZIP directory')
  const count = view.getUint16(end + 10, true)
  let at = view.getUint32(end + 16, true)
  const decoder = new TextDecoder()
  const entries: Entry[] = []
  for (let i = 0; i < count; i += 1) {
    if (at + 46 > bytes.length || view.getUint32(at, true) !== CENTRAL_FILE)
      throw new MxlError(`Entry ${i + 1} of the ZIP directory is broken at byte ${at}`)
    const nameLength = view.getUint16(at + 28, true)
    const extra = view.getUint16(at + 30, true)
    const comment = view.getUint16(at + 32, true)
    entries.push({
      method: view.getUint16(at + 10, true),
      size: view.getUint32(at + 20, true),
      local: view.getUint32(at + 42, true),
      name: decoder.decode(bytes.subarray(at + 46, at + 46 + nameLength)),
    })
    at += 46 + nameLength + extra + comment
  }
  return entries
}

async function contentOf(
  bytes: Uint8Array,
  entry: Entry,
  room: UnpackingRoom,
): Promise<Uint8Array> {
  try {
    return await inflatedOf(bytes, entry, room)
  } catch (error) {
    if (error instanceof MxlError || error instanceof MxlTooLargeError) throw error
    throw new MxlError(`${entry.name} in the archive does not inflate`, { cause: error })
  }
}

async function inflatedOf(
  bytes: Uint8Array,
  entry: Entry,
  room: UnpackingRoom,
): Promise<Uint8Array> {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  if (view.getUint32(entry.local, true) !== LOCAL_FILE)
    throw new MxlError(`${entry.name} has no local header at byte ${entry.local}`)
  const start =
    entry.local +
    30 +
    view.getUint16(entry.local + 26, true) +
    view.getUint16(entry.local + 28, true)
  const data = bytes.slice(start, start + entry.size)
  if (entry.method === STORED) {
    take(room, data.length)
    return data
  }
  if (entry.method !== DEFLATED)
    throw new MxlError(`${entry.name} is packed with ZIP method ${entry.method}`)
  const counted = new TransformStream<Uint8Array<ArrayBuffer>, Uint8Array<ArrayBuffer>>({
    transform(chunk, through) {
      take(room, chunk.length)
      through.enqueue(chunk)
    },
  })
  const stream = new Blob([data])
    .stream()
    .pipeThrough(new DecompressionStream('deflate-raw'))
    .pipeThrough(counted)
  return new Uint8Array(await new Response(stream).arrayBuffer())
}

const STYLE_FILE = 'score_style.mss'
const SCORE_FILE = /\.(musicxml|xml|mscx)$/i

export interface PackedScore {
  readonly text: string
  readonly style?: string
}

export async function unzipScore(
  bytes: Uint8Array,
  room: UnpackingRoom = unpackingRoom(),
): Promise<PackedScore> {
  const entries = entriesOf(bytes)
  const byName = new Map(entries.map((entry) => [entry.name, entry]))
  const container = byName.get(CONTAINER)
  let path: string | undefined
  if (container) {
    try {
      const root = parseXml(decodeXml(await contentOf(bytes, container, room)))
      const rootfiles = childAt(root, 'rootfiles')

      path = (rootfiles ? childrenOf(rootfiles, 'rootfile') : [])
        .map((rootfile) => rootfile.attrs['full-path'])
        .find((name) => name !== undefined && SCORE_FILE.test(name))
    } catch (error) {
      if (!(error instanceof XmlError)) throw error
    }
  }
  const score =
    (path === undefined ? undefined : byName.get(path)) ??
    entries.find((entry) => !entry.name.startsWith('META-INF/') && SCORE_FILE.test(entry.name))
  if (!score) throw new MxlError(`No score among ${entries.length} files in the archive`)
  const style = byName.get(STYLE_FILE)
  return {
    text: decodeXml(await contentOf(bytes, score, room)),
    ...(style ? { style: decodeXml(await contentOf(bytes, style, room)) } : {}),
  }
}

const MUSIC_FILE = /\.(musicxml|xml|mxl|mscz|mscx|midi?)$/i
const HIDDEN = /(^|\/)(\.|__MACOSX\/|META-INF\/)/

export const isPackedScore = (bytes: Uint8Array): boolean =>
  entriesOf(bytes).some((entry) => entry.name === CONTAINER)

export interface MusicFile {
  readonly name: string
  readonly bytes: Uint8Array
}

export const unzipMusic = (
  bytes: Uint8Array,
  room: UnpackingRoom = unpackingRoom(),
): Promise<MusicFile[]> =>
  Promise.all(
    entriesOf(bytes)
      .filter(({ name }) => MUSIC_FILE.test(name) && !HIDDEN.test(name))
      .map(async (entry) => ({ name: entry.name, bytes: await contentOf(bytes, entry, room) })),
  )

const ROOT_SCORE = fileNamed('score', FILE_FORMATS.musicXml)

const container = (path: string, type: string) => `<?xml version="1.0" encoding="UTF-8"?>
<container><rootfiles><rootfile full-path="${path}" media-type="${type}"/></rootfiles></container>
`

export function writeMxl(xml: string): Promise<Uint8Array<ArrayBuffer>> {
  const encoder = new TextEncoder()
  return writeZip([
    { name: 'mimetype', data: encoder.encode(FILE_FORMATS.mxl.type), stored: true },
    { name: CONTAINER, data: encoder.encode(container(ROOT_SCORE, FILE_FORMATS.musicXml.type)) },
    { name: ROOT_SCORE, data: encoder.encode(xml) },
  ])
}

export function writeMscz(mscx: string, name = 'score'): Promise<Uint8Array<ArrayBuffer>> {
  const encoder = new TextEncoder()
  return writeZip([
    {
      name: CONTAINER,
      data: encoder.encode(container(fileNamed(name, FILE_FORMATS.mscx), FILE_FORMATS.mscx.type)),
    },
    { name: fileNamed(name, FILE_FORMATS.mscx), data: encoder.encode(mscx) },
  ])
}
