import * as v from 'valibot'
import { contentOrder, filledText, list, writtenText } from '@/shared/lib/schema'
import { BAND_TEMPO } from '@/entities/piece/@x/book'

const tempo = v.pipe(
  v.number(),
  v.integer(),
  v.minValue(BAND_TEMPO.min),
  v.maxValue(BAND_TEMPO.max),
)

const song = v.strictObject({
  id: filledText,
  name: filledText,
  by: v.string(),
  text: filledText,
  tempo,
  version: v.optional(writtenText),
})

export const sheetSetSchema = v.strictObject({
  id: filledText,
  order: contentOrder,
  kind: v.literal('sheets'),
  shelf: filledText,
  songs: list(song),
})

export type ChordSheetSong = v.InferOutput<typeof song>
