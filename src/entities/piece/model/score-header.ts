import { isRecord, plainText } from '@/shared/lib'

export const HEADER_FIELDS = [
  'subtitle',
  'composer',
  'lyricist',
  'arranger',
  'translator',
  'tune',
  'source',
  'year',
  'copyright',
] as const
export type HeaderField = (typeof HEADER_FIELDS)[number]

export const USUAL_HEADER_FIELDS: readonly HeaderField[] = [
  'subtitle',
  'composer',
  'lyricist',
  'arranger',
]

export type ScoreHeader = Readonly<Partial<Record<HeaderField, string>>>

export const HEADER_MAX = 80

export function headerLine(text: string): string | undefined {
  const line = plainText(text).slice(0, HEADER_MAX).trim()
  return line === '' ? undefined : line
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
  return Object.keys(header).length > 0 ? header : undefined
}
