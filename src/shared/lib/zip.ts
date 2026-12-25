export const LOCAL_FILE = 0x04034b50
export const CENTRAL_FILE = 0x02014b50
export const END_OF_DIRECTORY = 0x06054b50
export const STORED = 0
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
  readonly data: Uint8Array
}

export function writeZip(entries: readonly ZipFile[]): Uint8Array<ArrayBuffer> {
  const encoder = new TextEncoder()
  const files = entries.map((file) => ({
    ...file,
    path: encoder.encode(file.name),
    crc: crc32(file.data),
  }))
  const local = files.reduce((sum, file) => sum + 30 + file.path.length + file.data.length, 0)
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
    view.setUint16(at + 8, STORED, true)
    view.setUint32(at + 14, file.crc, true)
    view.setUint32(at + 18, file.data.length, true)
    view.setUint32(at + 22, file.data.length, true)
    view.setUint16(at + 26, file.path.length, true)
    out.set(file.path, at + 30)
    out.set(file.data, at + 30 + file.path.length)
    at += 30 + file.path.length + file.data.length
  }
  const directory = at
  files.forEach((file, index) => {
    view.setUint32(at, CENTRAL_FILE, true)
    view.setUint16(at + 4, MADE_ON_UNIX, true)
    view.setUint16(at + 6, 20, true)
    view.setUint16(at + 8, NAMES_IN_UTF8, true)
    view.setUint16(at + 10, STORED, true)
    view.setUint32(at + 16, file.crc, true)
    view.setUint32(at + 20, file.data.length, true)
    view.setUint32(at + 24, file.data.length, true)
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
