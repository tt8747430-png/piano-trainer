import * as v from 'valibot'
import { isRecord, plainText } from '@/shared/lib'

export const HEADER_FIELDS = [
  'subtitle',
  'composer',
  'opus',
  'lyricist',
  'arranger',
  'translator',
  'tune',
  'source',
  'year',
  'copyright',
] as const
export type HeaderField = (typeof HEADER_FIELDS)[number]

export interface ScoreHeader extends Readonly<Partial<Record<HeaderField, string>>> {
  readonly endText?: string
}

const PEOPLE = ['composer', 'lyricist', 'arranger', 'translator'] as const satisfies HeaderField[]

export function saidHeader(header: ScoreHeader, said: (names: string) => string): ScoreHeader {
  const people = PEOPLE.flatMap((field) => {
    const names = header[field]
    return names === undefined ? [] : [[field, said(names)]]
  })
  return { ...header, ...Object.fromEntries(people) }
}

export const HEADER_MAX = 80

function headerLine(text: string): string | undefined {
  const line = plainText(text).slice(0, HEADER_MAX).trim()
  return line === '' ? undefined : line
}

export const END_TEXT_MAX = 2000

function endTextOf(text: string): string | undefined {
  const lines = text
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((line) => plainText(line))
  const kept = lines.join('\n').trim().slice(0, END_TEXT_MAX).trim()
  return kept === '' ? undefined : kept
}

export function withEndText(header: ScoreHeader, text: string): ScoreHeader {
  const kept = endTextOf(text)
  const { endText: _was, ...rest } = header
  return kept === undefined ? rest : { ...rest, endText: kept }
}

export function withHeaderLine(header: ScoreHeader, field: HeaderField, text: string): ScoreHeader {
  const line = headerLine(text)
  const { [field]: _was, ...rest } = header
  return line === undefined ? rest : { ...rest, [field]: line }
}

export function savedHeader(saved: unknown): ScoreHeader | undefined {
  if (!isRecord(saved)) return undefined
  let header: ScoreHeader = {}
  for (const field of HEADER_FIELDS) {
    const text = saved[field]
    if (typeof text === 'string') header = withHeaderLine(header, field, text)
  }
  if (typeof saved.endText === 'string') header = withEndText(header, saved.endText)
  return Object.keys(header).length > 0 ? header : undefined
}

const headerLineSchema = v.optional(v.pipe(v.string(), v.maxLength(HEADER_MAX)))

export const scoreHeaderSchema: v.GenericSchema<unknown, ScoreHeader> = v.strictObject({
  subtitle: headerLineSchema,
  composer: headerLineSchema,
  opus: headerLineSchema,
  lyricist: headerLineSchema,
  arranger: headerLineSchema,
  translator: headerLineSchema,
  tune: headerLineSchema,
  source: headerLineSchema,
  year: headerLineSchema,
  copyright: headerLineSchema,
  endText: v.optional(v.pipe(v.string(), v.maxLength(END_TEXT_MAX))),
})
