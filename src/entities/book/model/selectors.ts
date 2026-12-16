import { BOOKS } from '../content/books'
import type { BookCollection } from './collection-schema'

export const bookOf = (id: string): BookCollection | undefined =>
  BOOKS.find((book) => book.id === id)

export const METHOD_BOOKS = BOOKS.flatMap((book) => (book.kind === 'method' ? [book] : []))

export const methodBookOf = (id: string) => METHOD_BOOKS.find((book) => book.id === id)
