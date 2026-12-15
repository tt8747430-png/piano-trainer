import { isRecord } from '@/shared/lib'
import { isLocalText } from '@/shared/i18n'
import { sanitiseStyle } from '@/shared/lib/style'
import type { LessonBlock, LessonSection } from './types'

export type About = readonly LessonSection[]

const isBlock = (value: unknown): value is LessonBlock =>
  isRecord(value) && typeof value.kind === 'string'

function styled<T extends { readonly style?: unknown }>(value: T): T {
  if (value.style === undefined) return value
  return { ...value, style: sanitiseStyle(value.style) }
}

export function readAbout(value: unknown): About | undefined {
  if (!Array.isArray(value)) return undefined
  const sections: LessonSection[] = []
  const list: readonly unknown[] = value
  for (const section of list) {
    if (!isRecord(section)) return undefined
    if (!isLocalText(section.heading) || !Array.isArray(section.blocks)) return undefined
    if (!section.blocks.every(isBlock)) return undefined
    if (section.takeaway !== undefined && !isLocalText(section.takeaway)) return undefined
    sections.push({
      heading: section.heading,
      blocks: section.blocks.map((block) => styled(block)),
      ...(section.takeaway ? { takeaway: section.takeaway } : {}),
      ...(section.style !== undefined ? { style: sanitiseStyle(section.style) } : {}),
      ...(section.takeawayStyle !== undefined
        ? { takeawayStyle: sanitiseStyle(section.takeawayStyle) }
        : {}),
    })
  }
  return sections
}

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
