import { answered, committed } from '@/shared/lib/indexed-db'

const DATABASE = 'pt-recordings'
const STORE = 'files'
const DEVICE = 'device:'
const SWEPT_AFTER_MS = 24 * 60 * 60 * 1000

export const deviceRecording = (id: string): string => `${DEVICE}${id}`

const fileId = (src: string): string | null =>
  src.startsWith(DEVICE) ? src.slice(DEVICE.length) : null

async function open(): Promise<IDBDatabase> {
  const request = indexedDB.open(DATABASE, 1)
  request.onupgradeneeded = () => {
    request.result.createObjectStore(STORE)
  }
  return answered(request)
}

let opened: Promise<IDBDatabase> | null = null
function database(): Promise<IDBDatabase> {
  opened ??= open().catch((error: unknown) => {
    opened = null
    throw error
  })
  return opened
}

interface KeptFile {
  readonly file: Blob
  readonly addedAt: number
}

export async function keepRecordingFile(
  id: string,
  file: Blob,
  addedAt = Date.now(),
): Promise<void> {
  const transaction = (await database()).transaction(STORE, 'readwrite')
  const kept: KeptFile = { file, addedAt }
  transaction.objectStore(STORE).put(kept, id)
  await committed(transaction)
}

export async function recordingBytes(src: string): Promise<ArrayBuffer | null> {
  const id = fileId(src)
  if (id === null) {
    const response = await fetch(src)
    return response.ok ? response.arrayBuffer() : null
  }
  const request: IDBRequest<KeptFile | undefined> = (await database())
    .transaction(STORE)
    .objectStore(STORE)
    .get(id)
  return (await answered(request))?.file.arrayBuffer() ?? null
}

export async function sweepRecordingFiles(
  used: ReadonlySet<string>,
  now = Date.now(),
): Promise<void> {
  const transaction = (await database()).transaction(STORE, 'readwrite')
  const cursors = transaction.objectStore(STORE).openCursor()
  cursors.onsuccess = () => {
    const cursor = cursors.result
    if (!cursor) return
    const kept: KeptFile = cursor.value
    if (!used.has(deviceRecording(String(cursor.key))) && now - kept.addedAt > SWEPT_AFTER_MS)
      cursor.delete()
    cursor.continue()
  }
  await committed(transaction)
}
