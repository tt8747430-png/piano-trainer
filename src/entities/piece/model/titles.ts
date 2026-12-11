import type { Locale } from '@/shared/i18n'
import type { Entry } from './types'

interface EntryTitles {
  readonly primary: string
  readonly secondary?: string
}

export function entryTitles(
  entry: {
    readonly kind?: Entry['kind']
    readonly title: string
    readonly titleEn?: string
    readonly titleRu?: string
  },
  locale: Locale,
): EntryTitles {
  const translated = locale === 'en' ? entry.titleEn : entry.titleRu
  if (!translated) return { primary: entry.title }
  return entry.kind === 'study'
    ? { primary: translated }
    : { primary: translated, secondary: entry.title }
}

export const entryWords = (entry: Entry): string[] => [
  entry.title,
  entry.titleEn ?? '',
  entry.titleRu ?? '',
  'header' in entry ? (entry.header?.subtitle ?? '') : '',
  ...(entry.credits ?? []).flatMap((credit) => (credit.role === 'unknown' ? [] : [credit.names])),
]

const AUTHOR_ROLES = ['music', 'words-and-music', 'authors'] as const

export const entryAuthor = (entry: Pick<Entry, 'credits'>): string | undefined =>
  AUTHOR_ROLES.flatMap((role) =>
    (entry.credits ?? []).flatMap((credit) =>
      credit.role === role && 'names' in credit ? [credit.names] : [],
    ),
  )[0]
