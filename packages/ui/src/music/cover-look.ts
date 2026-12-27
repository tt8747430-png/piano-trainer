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
export type CoverPaint = (typeof COVER_PAINTS)[number]

export interface CoverLook {
  readonly picture: CoverPicture
  readonly paint: CoverPaint
}
