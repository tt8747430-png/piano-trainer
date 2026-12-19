import * as v from 'valibot'
import { contentOrder, filledText, list, textFor } from '@/shared/lib/schema'
import { BAND_TEMPO } from '@/entities/piece/@x/book'

const tempo = v.pipe(
  v.number(),
  v.integer(),
  v.minValue(BAND_TEMPO.min),
  v.maxValue(BAND_TEMPO.max),
)

function sheetSetSchemas(published: boolean) {
  const song = v.strictObject({
    id: filledText,
    name: filledText,
    by: v.string(),
    text: published ? filledText : v.string(),
    tempo,
    version: v.optional(textFor(published)),
  })
  const set = v.strictObject({
    id: filledText,
    order: contentOrder,
    kind: v.literal('sheets'),
    shelf: filledText,
    songs: list(song),
  })
  return { song, set }
}

const published = sheetSetSchemas(true)
const drafted = sheetSetSchemas(false)

export const sheetSetSchemaFor = (publishing: boolean) => (publishing ? published : drafted).set

export type ChordSheetSong = v.InferOutput<typeof published.song>
