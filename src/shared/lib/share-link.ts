export type LinkShared = 'shared' | 'copied' | 'failed'

export async function shareLink({
  title,
  path,
}: {
  title: string
  path: string
}): Promise<LinkShared | null> {
  const url = new URL(path, window.location.origin).href
  try {
    if (typeof navigator.share === 'function') {
      await navigator.share({ title, url })
      return 'shared'
    }
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') return null
    return 'failed'
  }
  return (await copyText(url)) ? 'copied' : 'failed'
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}
