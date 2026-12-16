import type { About } from './types'

export type { About } from './types'

export const hasAbout = (about: About | undefined): about is About =>
  !!about?.some(
    (section) =>
      section.blocks.length > 0 ||
      section.heading.en.trim() !== '' ||
      section.heading.ru.trim() !== '',
  )

export function imageSource(src: string): string | null {
  if (!src.startsWith('https://')) return null
  try {
    const url = new URL(src)
    return url.protocol === 'https:' ? url.href : null
  } catch {
    return null
  }
}
