const KEEP_ADDRESS_MS = 40_000

export function downloadFile(bytes: Uint8Array<ArrayBuffer>, name: string, type: string): void {
  const address = URL.createObjectURL(new Blob([bytes], { type }))
  const link = document.createElement('a')
  link.href = address
  link.download = name
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(address), KEEP_ADDRESS_MS)
}

const UNSAFE = /[/\\:*?"<>|]/g

export const fileTitle = (title: string): string =>
  title.replace(UNSAFE, '-').replace(/^[-\s]+|[-\s]+$/g, '')
