import { METHOD_BOOK_IDS } from '@/entities/book'
export type AccompanimentPart = (typeof METHOD_BOOK_IDS)[number] | 'styles' | 'yours'
