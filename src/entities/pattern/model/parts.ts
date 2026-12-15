import { METHOD_BOOK_IDS } from '@/entities/book'
import { isOneOf } from '@/shared/lib'

export const ACCOMPANIMENT_PARTS = [...METHOD_BOOK_IDS, 'styles', 'yours'] as const
export type AccompanimentPart = (typeof ACCOMPANIMENT_PARTS)[number]
export const isAccompanimentPart = isOneOf(ACCOMPANIMENT_PARTS)
