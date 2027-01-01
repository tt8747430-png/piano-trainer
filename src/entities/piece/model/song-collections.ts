import { COVER_PAINTS, COVER_PICTURES } from '@piano/ui/music'
import * as v from 'valibot'

import {
  contentOrder,
  filledText,
  list,
  parseRow,
  writtenText,
  type Parsed,
} from '@/shared/lib/schema'
import { entryFields } from './piece-schema'
import type { Listing } from './types'

export const SONG_COLLECTIONS_ID = 'songs'

const listing: v.GenericSchema<unknown, Listing> = v.strictObject({
  ...entryFields(true),
  kind: v.literal('listing'),
})
const collection = v.strictObject({
  id: filledText,
  name: writtenText,
  look: v.optional(
    v.strictObject({ picture: v.picklist(COVER_PICTURES), paint: v.picklist(COVER_PAINTS) }),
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

export const songCollectionsSchema = v.strictObject({
  id: filledText,
  order: contentOrder,
  kind: v.literal('songs'),
  collections,
})

export type SongCollections = v.InferOutput<typeof songCollectionsSchema>
export type SongCollectionPlan = SongCollections['collections'][number]

export const parseSongCollections = (id: string, body: unknown): Parsed<SongCollections> =>
  parseRow(songCollectionsSchema, id, body)
