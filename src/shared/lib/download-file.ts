import { fileNamed, type FileFormat } from './file-format'

const KEEP_ADDRESS_MS = 40_000

export function downloadFile(
  bytes: Uint8Array<ArrayBuffer>,
  title: string,
  format: FileFormat,
): void {
  const address = URL.createObjectURL(new Blob([bytes], { type: format.type }))
  const link = document.createElement('a')
  link.href = address
  link.download = fileNamed(title, format)
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(address), KEEP_ADDRESS_MS)
}

const UNSAFE = /[/\\:*?"<>|]/g

const NAMELESS = 'Piano Trainer'

export const fileTitle = (title: string): string =>
  title.replace(UNSAFE, '-').replace(/^[-.\s]+|[-\s]+$/g, '') || NAMELESS
