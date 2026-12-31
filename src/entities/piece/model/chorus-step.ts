import { isRecord } from '@/shared/lib'

const JOINER = '\u2060'
const VERSES: ReadonlySet<string> = new Set(['lyrics', 'verses'])

const starsKept = (verse: string): string =>
  verse.replace(/(^|[ \t\n\r])\*/g, `$1${JOINER}*`).replace(/\*(?=[ \t\n\r]|$)/g, `*${JOINER}`)

function kept(value: unknown, verses: boolean): unknown {
  if (typeof value === 'string') return verses ? starsKept(value) : value
  if (Array.isArray(value)) return value.map((each: unknown) => kept(each, verses))
  return isRecord(value) ? lyricStarsKept(value) : value
}

export const lyricStarsKept = (body: Record<string, unknown>): Record<string, unknown> =>
  Object.fromEntries(
    Object.entries(body).map(([field, value]) => [field, kept(value, VERSES.has(field))]),
  )
