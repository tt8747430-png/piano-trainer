import * as v from 'valibot'
import { DRUM_VOICES, SHEET_METERS } from '@/shared/lib/arrangement'
import { filledText, parseRow, textFor, type Parsed } from '@/shared/lib/schema'
import { BAND_FAMILIES } from './style-types'
import { LEFT_FIGURE_IDS, RIGHT_FIGURE_IDS } from './types'

const drumLine = v.pipe(
  v.string(),
  v.regex(/^[Xxo.]+$/, 'Expected strokes written with X, x, o and .'),
)
const bassLine = v.pipe(
  v.string(),
  v.regex(/^[Rr58A3a._]+$/, 'Expected bass steps written with R, r, 5, 8, 3, A, a, . and _'),
)
const drumGrid = v.record(v.picklist(DRUM_VOICES), drumLine)

const variation = v.strictObject({
  rh: v.picklist(RIGHT_FIGURE_IDS),
  lh: v.picklist(LEFT_FIGURE_IDS),
  bass: v.optional(bassLine),
  drums: v.optional(drumGrid),
  fill: v.optional(v.strictObject({ bass: v.optional(bassLine), drums: v.optional(drumGrid) })),
  crash: v.optional(v.boolean()),
})

export const styleSchema = v.strictObject({
  id: filledText,
  order: v.pipe(v.number(), v.integer(), v.minValue(1)),
  family: v.picklist(BAND_FAMILIES),
  name: textFor(true),
  tempo: v.pipe(v.number(), v.integer(), v.minValue(1)),
  meter: v.optional(v.picklist(SHEET_METERS)),
  swing: v.optional(v.boolean()),
  bass: v.optional(v.picklist(['bassElectric', 'bassUpright'])),
  variations: v.pipe(v.array(variation), v.minLength(1)),
})

export type StyleEntry = v.InferOutput<typeof styleSchema>
export type StyleVariationEntry = v.InferOutput<typeof variation>
export type DrumGridEntry = v.InferOutput<typeof drumGrid>

export const parseStyle = (id: string, body: unknown): Parsed<StyleEntry> =>
  parseRow(styleSchema, id, body)
