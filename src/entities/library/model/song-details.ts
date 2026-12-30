import { isOneOf } from '@piano/ui/lib'
import { isStage, type Stage } from '@/entities/step/@x/library'
import { isRecord } from '@/shared/lib'

export const SONG_GENRES = [
  'hymn',
  'worship',
  'christmas',
  'folk',
  'classical',
  'pop',
  'jazz',
  'children',
  'study',
] as const
export type SongGenre = (typeof SONG_GENRES)[number]

export const SONG_LANGUAGES = ['en', 'ru', 'uk', 'de', 'la', 'other', 'instrumental'] as const
type SongLanguage = (typeof SONG_LANGUAGES)[number]

const MOST_TAGS = 12
export const TAG_MAX = 24

export interface SongDetails {
  readonly level: Stage | null
  readonly genre: SongGenre | null
  readonly language: SongLanguage | null
  readonly tags: readonly string[]
}

export const NO_DETAILS: SongDetails = { level: null, genre: null, language: null, tags: [] }

const isGenre = isOneOf(SONG_GENRES)
const isLanguage = isOneOf(SONG_LANGUAGES)

export function tagOf(text: string): string | null {
  const tag = text.trim().replace(/\s+/g, ' ').toLocaleLowerCase().slice(0, TAG_MAX).trim()
  return tag === '' ? null : tag
}

export function tagsOf(values: readonly unknown[]): string[] {
  const kept: string[] = []
  for (const value of values) {
    const tag = typeof value === 'string' ? tagOf(value) : null
    if (tag !== null && !kept.includes(tag)) kept.push(tag)
  }
  return kept.slice(0, MOST_TAGS)
}

export function tagSuggestions<K extends string>(
  details: Readonly<Partial<Record<K, SongDetails>>>,
  chosen: readonly string[],
  typed: string,
): string[] {
  const part = tagOf(typed) ?? ''
  const all = new Set(
    Object.values<SongDetails | undefined>(details).flatMap((each) => each?.tags ?? []),
  )
  return [...all]
    .filter((tag) => !chosen.includes(tag) && tag.includes(part))
    .sort((a, b) => a.localeCompare(b))
}

export function sanitiseSongDetails(value: unknown): SongDetails {
  const saved = isRecord(value) ? value : {}
  return {
    level: isStage(saved.level) ? saved.level : null,
    genre: isGenre(saved.genre) ? saved.genre : null,
    language: isLanguage(saved.language) ? saved.language : null,
    tags: Array.isArray(saved.tags) ? tagsOf(saved.tags) : [],
  }
}

export const isEmptyDetails = (details: SongDetails) =>
  details.level === null &&
  details.genre === null &&
  details.language === null &&
  details.tags.length === 0
