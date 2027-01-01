import * as v from 'valibot'
import { sheetSetSchema } from './sheet-set-schema'
import { songCollectionsSchema } from '@/entities/piece/@x/book'
import { contentOrder, filledText, parseRow, writtenText, type Parsed } from '@/shared/lib/schema'

const written = {
  id: filledText,
  order: contentOrder,
  title: filledText,
  author: filledText,
}
const book = v.strictObject({ ...written, kind: v.literal('book') })
const method = v.strictObject({ ...written, kind: v.literal('method'), name: writtenText })
const shelf = v.strictObject({
  id: filledText,
  order: contentOrder,
  kind: v.literal('shelf'),
  name: writtenText,
  book: v.optional(filledText),
})

export const collectionSchema = v.variant('kind', [
  book,
  method,
  shelf,
  sheetSetSchema,
  songCollectionsSchema,
])

export type CollectionRow = v.InferOutput<typeof collectionSchema>
export type BookCollection = v.InferOutput<typeof book | typeof method>

export const parseCollection = (id: string, body: unknown): Parsed<CollectionRow> =>
  parseRow(collectionSchema, id, body)
