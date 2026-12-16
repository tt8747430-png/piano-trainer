import { METHOD_BOOK_IDS } from '@/entities/book/@x/pattern'
export type AccompanimentPart = (typeof METHOD_BOOK_IDS)[number] | 'styles' | 'yours'
