import * as v from 'valibot'
import { filledText, list, textFor } from '@/shared/lib/schema'
import { SHEET_TEMPO } from './types'

const tempo = v.pipe(
  v.number(),
  v.integer(),
  v.minValue(SHEET_TEMPO.min),
  v.maxValue(SHEET_TEMPO.max),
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
export type SheetSet = v.InferOutput<typeof published.set>
