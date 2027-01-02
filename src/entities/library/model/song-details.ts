import { foldText, isOneOf } from '@piano/ui/lib'
import { isStage, type Stage } from '@/entities/step/@x/library'
import { hasTag, isRecord, tagsOf } from '@/shared/lib'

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

export const MOST_TAGS = 12

export interface SongDetails {
  readonly level: Stage | null
  readonly genre: SongGenre | null
  readonly language: SongLanguage | null
  readonly tags: readonly string[]
}

export const NO_DETAILS: SongDetails = { level: null, genre: null, language: null, tags: [] }

const isGenre = isOneOf(SONG_GENRES)
const isLanguage = isOneOf(SONG_LANGUAGES)

export function tagSuggestions<K extends string>(
  details: Readonly<Partial<Record<K, SongDetails>>>,
  chosen: readonly string[],
  typed: string,
): string[] {
  const part = foldText(typed.trim())
  const all = Object.values<SongDetails | undefined>(details).flatMap((each) => each?.tags ?? [])
  return tagsOf(all, all.length)
    .filter((tag) => !hasTag(chosen, tag) && foldText(tag).includes(part))
    .sort((a, b) => a.localeCompare(b))
}

export function sanitiseSongDetails(value: unknown): SongDetails {
  const saved = isRecord(value) ? value : {}
  return {
    level: isStage(saved.level) ? saved.level : null,
    genre: isGenre(saved.genre) ? saved.genre : null,
    language: isLanguage(saved.language) ? saved.language : null,
    tags: Array.isArray(saved.tags) ? tagsOf(saved.tags, MOST_TAGS) : [],
  }
}

export const isEmptyDetails = (details: SongDetails) =>
  details.level === null &&
  details.genre === null &&
  details.language === null &&
  details.tags.length === 0
