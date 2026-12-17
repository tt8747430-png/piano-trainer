import * as v from 'valibot'
import { FOLDER_PAINTS, FOLDER_PICTURES } from '@/entities/library/@x/piece'
import { contentOrder, filledText, list, parseRow, textFor, type Parsed } from '@/shared/lib/schema'
import { entryFields } from './piece-schema'
import type { Listing } from './types'

export const SONG_COLLECTIONS_ID = 'songs'

export function songCollectionsSchemaFor(published: boolean) {
  const listing: v.GenericSchema<unknown, Listing> = v.strictObject({
    ...entryFields(published),
    kind: v.literal('listing'),
  })
  const collection = v.strictObject({
    id: filledText,
    name: textFor(published),
    look: v.optional(
      v.strictObject({ picture: v.picklist(FOLDER_PICTURES), paint: v.picklist(FOLDER_PAINTS) }),
    ),
    book: v.optional(filledText),
    studies: v.optional(v.literal(true)),
    entries: list(v.union([filledText, listing])),
  })
  const collections = v.pipe(
    list(collection),
    v.check(
      (each) => new Set(each.map(({ id }) => id)).size === each.length,
      'Expected each collection once',
    ),
  )
  return v.strictObject({
    id: filledText,
    order: contentOrder,
    kind: v.literal('songs'),
    collections,
  })
}

const published = songCollectionsSchemaFor(true)

export type SongCollections = v.InferOutput<typeof published>
export type SongCollectionPlan = SongCollections['collections'][number]

export const parseSongCollections = (id: string, body: unknown): Parsed<SongCollections> =>
  parseRow(published, id, body)
