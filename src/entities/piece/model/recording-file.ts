import { CONTENT_FILES_URL } from '@/shared/config'
import type { Recording } from '@/shared/lib/schedule'
import type { RecordedFile } from './piece-schema'

/** The address of a file in the public `content` bucket. */
export const contentFileUrl = (file: string, base: string = CONTENT_FILES_URL): string =>
  `${base}/${file}`

/** A row's recording as the player takes it: none when the row names no file. */
export function recordingOf(
  recorded: RecordedFile | undefined,
  base: string = CONTENT_FILES_URL,
): Recording | undefined {
  if (!recorded?.file) return undefined
  const { file, ...timing } = recorded
  return { ...timing, src: contentFileUrl(file, base) }
}

/** A recording as its row keeps it: the path in the bucket when it plays from there. */
export function recordedFile(recording: Recording, base: string = CONTENT_FILES_URL): RecordedFile {
  const { src, ...timing } = recording
  const prefix = `${base}/`
  return src.startsWith(prefix) ? { ...timing, file: src.slice(prefix.length) } : timing
}
