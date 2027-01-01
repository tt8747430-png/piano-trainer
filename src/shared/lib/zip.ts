export const LOCAL_FILE = 0x04034b50
export const CENTRAL_FILE = 0x02014b50
export const END_OF_DIRECTORY = 0x06054b50
export const STORED = 0
export const DEFLATED = 8
const NAMES_IN_UTF8 = 0x0800
const MADE_ON_UNIX = 0x0314
const READABLE_FILE = 0o100644 * 0x10000

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n
  for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  return c >>> 0
})
function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff
  for (const byte of bytes) crc = (CRC_TABLE[(crc ^ byte) & 0xff] ?? 0) ^ (crc >>> 8)
  return (crc ^ 0xffffffff) >>> 0
}

interface ZipFile {
  readonly name: string
  readonly data: Uint8Array<ArrayBuffer>
  readonly stored?: boolean
}

async function deflated(data: Uint8Array<ArrayBuffer>): Promise<Uint8Array> {
  const stream = new Blob([data]).stream().pipeThrough(new CompressionStream('deflate-raw'))
  return new Uint8Array(await new Response(stream).arrayBuffer())
}

async function packed({ data, stored = false }: ZipFile) {
  const smaller = stored ? data : await deflated(data)
  return smaller.length < data.length
    ? { method: DEFLATED, bytes: smaller }
    : { method: STORED, bytes: data }
}

const FIRST_YEAR = 1980

const dosTime = (at: Date) =>
  (at.getHours() << 11) | (at.getMinutes() << 5) | Math.floor(at.getSeconds() / 2)
const dosDate = (at: Date) =>
  (Math.max(0, at.getFullYear() - FIRST_YEAR) << 9) | ((at.getMonth() + 1) << 5) | at.getDate()

export async function writeZip(
  entries: readonly ZipFile[],
  packedAt: Date = new Date(),
): Promise<Uint8Array<ArrayBuffer>> {
  const encoder = new TextEncoder()
  const files = await Promise.all(
    entries.map(async (file) => ({
      ...(await packed(file)),
      size: file.data.length,
      path: encoder.encode(file.name),
      crc: crc32(file.data),
    })),
  )
  const local = files.reduce((sum, file) => sum + 30 + file.path.length + file.bytes.length, 0)
  const central = files.reduce((sum, file) => sum + 46 + file.path.length, 0)
  const out = new Uint8Array(local + central + 22)
  const view = new DataView(out.buffer)
  let at = 0
  const offsets: number[] = []
  for (const file of files) {
    offsets.push(at)
    view.setUint32(at, LOCAL_FILE, true)
    view.setUint16(at + 4, 20, true)
    view.setUint16(at + 6, NAMES_IN_UTF8, true)
    view.setUint16(at + 8, file.method, true)
    view.setUint16(at + 10, dosTime(packedAt), true)
    view.setUint16(at + 12, dosDate(packedAt), true)
    view.setUint32(at + 14, file.crc, true)
    view.setUint32(at + 18, file.bytes.length, true)
    view.setUint32(at + 22, file.size, true)
    view.setUint16(at + 26, file.path.length, true)
    out.set(file.path, at + 30)
    out.set(file.bytes, at + 30 + file.path.length)
    at += 30 + file.path.length + file.bytes.length
  }
  const directory = at
  files.forEach((file, index) => {
    view.setUint32(at, CENTRAL_FILE, true)
    view.setUint16(at + 4, MADE_ON_UNIX, true)
    view.setUint16(at + 6, 20, true)
    view.setUint16(at + 8, NAMES_IN_UTF8, true)
    view.setUint16(at + 10, file.method, true)
    view.setUint16(at + 12, dosTime(packedAt), true)
    view.setUint16(at + 14, dosDate(packedAt), true)
    view.setUint32(at + 16, file.crc, true)
    view.setUint32(at + 20, file.bytes.length, true)
    view.setUint32(at + 24, file.size, true)
    view.setUint16(at + 28, file.path.length, true)
    view.setUint32(at + 38, READABLE_FILE, true)
    view.setUint32(at + 42, offsets[index] ?? 0, true)
    out.set(file.path, at + 46)
    at += 46 + file.path.length
  })
  view.setUint32(at, END_OF_DIRECTORY, true)
  view.setUint16(at + 8, files.length, true)
  view.setUint16(at + 10, files.length, true)
  view.setUint32(at + 12, at - directory, true)
  view.setUint32(at + 16, directory, true)
  return out
}
