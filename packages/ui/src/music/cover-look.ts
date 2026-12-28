import { isOneOf } from '../lib/is-one-of'
import type { Paint } from '../paint'

export const COVER_PICTURES = [
  'music',
  'piano',
  'mic',
  'guitar',
  'headphones',
  'drum',
  'church',
  'book',
  'heart',
  'star',
  'sun',
  'leaf',
] as const
export type CoverPicture = (typeof COVER_PICTURES)[number]
export const isCoverPicture = isOneOf(COVER_PICTURES)

export const COVER_PAINTS = [
  'sand',
  'sky',
  'grass',
  'yellow',
  'lilac',
] as const satisfies readonly Paint[]
type CoverPaint = (typeof COVER_PAINTS)[number]

export interface CoverLook {
  readonly picture: CoverPicture
  readonly paint: CoverPaint
}

export function coverPaint(id: string): CoverPaint {
  let hash = 0
  for (const char of id) hash = (hash * 31 + (char.codePointAt(0) ?? 0)) >>> 0
  return COVER_PAINTS[hash % COVER_PAINTS.length] ?? 'sky'
}
