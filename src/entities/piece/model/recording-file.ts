import { CONTENT_FILES_URL } from '@/shared/config'
import type { Recording } from '@/shared/lib/schedule'
import type { RecordedFile } from './piece-schema'
export const contentFileUrl = (file: string, base: string = CONTENT_FILES_URL): string =>
  `${base}/${file}`
export function recordingsOf(
  recorded: readonly RecordedFile[] | undefined,
  base: string = CONTENT_FILES_URL,
): readonly Recording[] {
  return (recorded ?? []).flatMap(({ file, ...timing }) =>
    file ? [{ ...timing, src: contentFileUrl(file, base) }] : [],
  )
}
export function recordedFile(recording: Recording, base: string = CONTENT_FILES_URL): RecordedFile {
  const { src, ...timing } = recording
  const prefix = `${base}/`
  return src.startsWith(prefix) ? { ...timing, file: src.slice(prefix.length) } : timing
}
