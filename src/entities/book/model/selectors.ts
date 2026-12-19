import { contentOfKind, perContentRevision } from '@/shared/api/content'
import { inContentOrder } from '@/shared/lib'
import { parseCollection, type BookCollection, type CollectionRow } from './collection-schema'

const allCollections = perContentRevision((): readonly CollectionRow[] =>
  inContentOrder(contentOfKind('collection', parseCollection)),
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
