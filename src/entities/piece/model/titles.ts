import type { Locale } from '@piano/ui/lib'
import type { ScoreHeader } from './score-header'
import type { Entry } from './types'

interface EntryTitles {
  readonly primary: string
  readonly secondary?: string
}

function withoutSharedEnd(title: string, translated: string): string {
  const comma = title.indexOf(', ')
  return comma > 0 && translated.endsWith(title.slice(comma)) ? title.slice(0, comma) : title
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
    : { primary: translated, secondary: withoutSharedEnd(entry.title, translated) }
}

export const entryWords = (entry: Entry): string[] => [
  entry.title,
  entry.titleEn ?? '',
  entry.titleRu ?? '',
  'header' in entry ? (entry.header?.subtitle ?? '') : '',
  ...(entry.credits ?? []).flatMap((credit) => (credit.role === 'unknown' ? [] : [credit.names])),
]

const AUTHOR_ROLES = ['music', 'words-and-music', 'authors'] as const

export function entryAuthor(
  entry: Pick<Entry, 'credits'> & { readonly header?: ScoreHeader },
): string | undefined {
  const credited = AUTHOR_ROLES.flatMap((role) =>
    (entry.credits ?? []).flatMap((credit) =>
      credit.role === role && 'names' in credit ? [credit.names] : [],
    ),
  )
  return credited[0] ?? entry.header?.composer
}
