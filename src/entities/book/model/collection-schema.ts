import * as v from 'valibot'
import { sheetSetSchemaFor } from './sheet-set-schema'
import { songCollectionsSchemaFor } from '@/entities/piece/@x/book'
import { contentOrder, filledText, parseRow, textFor, type Parsed } from '@/shared/lib/schema'

function collectionSchemas(published: boolean) {
  const text = textFor(published)
  const written = {
    id: filledText,
    order: contentOrder,
    title: filledText,
    author: filledText,
  }
  const book = v.strictObject({ ...written, kind: v.literal('book') })
  const method = v.strictObject({ ...written, kind: v.literal('method'), name: text })
  const shelf = v.strictObject({
    id: filledText,
    order: contentOrder,
    kind: v.literal('shelf'),
    name: text,
    book: v.optional(filledText),
  })
  const collection = v.variant('kind', [
    book,
    method,
    shelf,
    sheetSetSchemaFor(published),
    songCollectionsSchemaFor(published),
  ])
  return { book: v.variant('kind', [book, method]), collection }
}

const published = collectionSchemas(true)
const drafted = collectionSchemas(false)

export const collectionSchema = published.collection

export type CollectionRow = v.InferOutput<typeof published.collection>
export type BookCollection = v.InferOutput<typeof published.book>

export const parseCollection = (id: string, body: unknown): Parsed<CollectionRow> =>
  parseRow(published.collection, id, body)

export const parseCollectionDraft = (id: string, body: unknown): Parsed<CollectionRow> =>
  parseRow(drafted.collection, id, body)
