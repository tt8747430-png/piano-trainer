import { contentOfKind, perContentRevision } from '@/shared/api/content'
import { inListedOrder } from '@/shared/lib'
import { COLLECTION_ORDER } from './collection-order'
import { parseCollection, type BookCollection, type Collection } from './collection-schema'

const allCollections = perContentRevision((): readonly Collection[] =>
  inListedOrder(contentOfKind('collection', parseCollection), COLLECTION_ORDER),
)

const books = (): readonly BookCollection[] =>
  allCollections().flatMap((each) => (each.kind === 'book' || each.kind === 'method' ? [each] : []))

export const bookOf = (id: string): BookCollection | undefined =>
  books().find((book) => book.id === id)

export const methodBooks = () => books().flatMap((book) => (book.kind === 'method' ? [book] : []))

export const methodBookOf = (id: string) => methodBooks().find((book) => book.id === id)

export const shelfCollections = () =>
  allCollections().flatMap((each) => (each.kind === 'shelf' ? [each] : []))

export const sheetSets = () =>
  allCollections().flatMap((each) => (each.kind === 'sheets' ? [each] : []))
