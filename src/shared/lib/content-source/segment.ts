import { contentHash } from '@/shared/lib/content-hash'

export interface Segment {
  readonly hash: string
  readonly context: string
  readonly src: string
}

const normalized = (text: string): string => text.trim().replace(/\s+/g, ' ')

export const segmentHash = (context: string, src: string): string =>
  contentHash(`${context}\u0004${normalized(src)}`)

export interface ShownSegment extends Segment {
  readonly shown: ReadonlyMap<number, string>
}

export const memoryHash = (src: string): string => contentHash(normalized(src))

export const segment = (context: string, src: string): Segment => ({
  hash: segmentHash(context, src),
  context,
  src,
})

const PLACEHOLDER = /<(\/?)(\d+)(\/?)>/g

export interface Mark {
  readonly n: number
  readonly shape: 'open' | 'close' | 'self'
}

export const marksOf = (text: string): Mark[] =>
  [...text.matchAll(PLACEHOLDER)].flatMap(([, closing, n, self]) =>
    closing && self ? [] : [{ n: Number(n), shape: closing ? 'close' : self ? 'self' : 'open' }],
  )

export const hasPlaceholder = (text: string): boolean => marksOf(text).length > 0

function shapeOf(text: string): string | null {
  const open: number[] = []
  const seen = new Set<number>()
  const shape: string[] = []
  for (const { n, shape: kind } of marksOf(text)) {
    if (kind === 'close') {
      if (open.pop() !== n) return null
      continue
    }
    if (seen.has(n)) return null
    seen.add(n)
    if (kind === 'open') open.push(n)
    shape.push(`${n}${kind === 'self' ? '/' : ''}`)
  }
  if (open.length > 0) return null
  return shape.sort().join(' ')
}

export function placeholderProblem(src: string, tgt: string): string | null {
  const expected = shapeOf(src)
  const given = shapeOf(tgt)
  if (given === null) return 'The placeholders in the translation are not closed in order'
  if (given !== expected)
    return `The translation must carry the placeholders ${expected ?? ''} and no others`
  return null
}

export const filled = (text: string, shown: ReadonlyMap<number, string>): string =>
  text.replace(PLACEHOLDER, (_, closing: string, n: string, self: string) =>
    self && !closing ? (shown.get(Number(n)) ?? '') : '',
  )
