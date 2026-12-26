import type { Locale, LocalText } from '@/shared/i18n'
import { saidHeader, withHeaderLine, type ScoreHeader } from './score-header'
import type { Credit } from './types'

export interface SongFacts {
  readonly title: string
  readonly about: string
}

interface FactsOf {
  readonly title: string
  readonly titleEn?: string
  readonly titleRu?: string
  readonly credits?: readonly Credit[]
  readonly note?: LocalText
  readonly header?: ScoreHeader
}

const WRITTEN = new Set<Credit['role']>(['music', 'words', 'words-and-music'])

const titleField = (piece: FactsOf, locale: Locale) =>
  locale === 'en' && piece.titleEn
    ? 'titleEn'
    : locale === 'ru' && piece.titleRu
      ? 'titleRu'
      : 'title'

export function songFacts(piece: FactsOf, locale: Locale): SongFacts {
  return {
    title: piece[titleField(piece, locale)] ?? piece.title,
    about: piece.note?.[locale] ?? '',
  }
}

export function withSongFacts<T extends FactsOf>(
  piece: T,
  facts: SongFacts,
  locale: Locale,
  oneLanguage = false,
): T {
  const about = facts.about.trim()
  const field = titleField(piece, locale)
  const next = { ...piece }
  const written: { -readonly [K in keyof FactsOf]: FactsOf[K] } = next
  delete written.note
  const title = facts.title.trim()
  if (field === 'title') written.title = title || piece.title
  else written[field] = title || piece[field]
  if (about)
    written.note =
      piece.note && !oneLanguage ? { ...piece.note, [locale]: about } : { en: about, ru: about }
  return next
}

export function shownCredits(piece: FactsOf): readonly Credit[] {
  const { composer, lyricist, arranger } = piece.header ?? {}
  const written = composer !== undefined || lyricist !== undefined
  if (!written && arranger === undefined) return piece.credits ?? []
  const kept = (piece.credits ?? []).filter(
    (credit) =>
      !(written && WRITTEN.has(credit.role)) &&
      !(arranger !== undefined && credit.role === 'harmony'),
  )
  const named: Credit[] =
    composer !== undefined && composer === lyricist
      ? [{ role: 'words-and-music', names: composer }]
      : [
          ...(lyricist === undefined ? [] : [{ role: 'words', names: lyricist } as const]),
          ...(composer === undefined ? [] : [{ role: 'music', names: composer } as const]),
        ]
  return [
    ...kept,
    ...named,
    ...(arranger === undefined ? [] : [{ role: 'harmony', names: arranger } as const]),
  ]
}

export const SONG_CREDITS = ['composer', 'lyricist', 'arranger'] as const
export type SongCredit = (typeof SONG_CREDITS)[number]

const CREDIT_ROLES: Readonly<Record<SongCredit, readonly Credit['role'][]>> = {
  composer: ['music', 'words-and-music'],
  lyricist: ['words', 'words-and-music'],
  arranger: ['harmony'],
}

export function songCredit(piece: FactsOf, field: SongCredit): string {
  const credit = shownCredits(piece).find((each) => CREDIT_ROLES[field].includes(each.role))
  return credit && credit.role !== 'unknown' ? credit.names : ''
}

export function withSongCredit<T extends FactsOf>(piece: T, field: SongCredit, text: string): T {
  const credits = piece.credits ?? []
  const shared = credits.find((credit) => credit.role === 'words-and-music')
  const split =
    shared && shared.role !== 'unknown' && field !== 'arranger'
      ? { composer: shared.names, lyricist: shared.names, ...piece.header }
      : (piece.header ?? {})
  const header = withHeaderLine(split, field, text)
  const gone = new Set<Credit['role']>(CREDIT_ROLES[field])
  if (field !== 'arranger') gone.add('words-and-music')
  return { ...piece, header, credits: credits.filter((credit) => !gone.has(credit.role)) }
}

const isText = (value: unknown): value is string => typeof value === 'string'
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

export function readNote(value: unknown): LocalText | undefined {
  return isRecord(value) && isText(value.en) && isText(value.ru)
    ? { en: value.en.slice(0, 2000), ru: value.ru.slice(0, 2000) }
    : undefined
}

export function printedHeader(
  piece: FactsOf,
  said: (names: string) => string = (names) => names,
): ScoreHeader | undefined {
  const named = Object.fromEntries(
    SONG_CREDITS.flatMap((field) => {
      const names = songCredit(piece, field)
      return names === '' ? [] : [[field, names]]
    }),
  )
  const header = saidHeader({ ...named, ...piece.header }, said)
  return Object.keys(header).length > 0 ? header : undefined
}
