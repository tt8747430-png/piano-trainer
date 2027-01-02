import type { LocalText } from '@piano/ui/lib'
import type { About } from './types'

export type { About } from './types'

const isSaid = (text: LocalText | undefined): boolean =>
  text !== undefined && (text.en.trim() !== '' || text.ru.trim() !== '')

export const hasAbout = (about: About | undefined): about is About =>
  !!about?.some(
    ({ heading, blocks, takeaway }) => blocks.length > 0 || isSaid(heading) || isSaid(takeaway),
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
