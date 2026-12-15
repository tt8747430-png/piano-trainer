import { isOneOf } from '@/shared/lib'

export const BOOK_IDS = [
  'bozhe-spasibo',
  'called-to-play',
  'called-to-play-2',
  'seven-types',
  'gorshkov',
] as const
export type BookId = (typeof BOOK_IDS)[number]

export interface Book {
  readonly title: string
  readonly author: string
}

export const METHOD_BOOK_IDS = [
  'called-to-play',
  'called-to-play-2',
  'seven-types',
  'gorshkov',
] as const satisfies readonly BookId[]
export type MethodBookId = (typeof METHOD_BOOK_IDS)[number]
export const isMethodBookId = isOneOf(METHOD_BOOK_IDS)
