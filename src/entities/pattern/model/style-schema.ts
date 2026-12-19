import * as v from 'valibot'
import { PATTERN_FAMILY } from './style-types'
import { DRUM_VOICES, SHEET_METERS } from '@/shared/lib/arrangement'
import { BASS_SOUNDS } from '@/shared/lib/music'
import { DRUM_KITS } from '@/shared/lib/schedule'
import { contentOrder, filledText, parseRow, textFor, type Parsed } from '@/shared/lib/schema'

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
  rh: filledText,
  lh: filledText,
  bass: v.optional(bassLine),
  drums: v.optional(drumGrid),
  fill: v.optional(v.strictObject({ bass: v.optional(bassLine), drums: v.optional(drumGrid) })),
  crash: v.optional(v.boolean()),
})

export const styleSchema = v.strictObject({
  id: filledText,
  order: contentOrder,
  family: v.pipe(
    filledText,
    v.check(
      (family) => family !== PATTERN_FAMILY,
      'The piano patterns family holds your own patterns',
    ),
  ),
  name: textFor(true),
  tempo: v.pipe(v.number(), v.integer(), v.minValue(1)),
  meter: v.optional(v.picklist(SHEET_METERS)),
  swing: v.optional(v.boolean()),
  bass: v.optional(v.picklist(BASS_SOUNDS)),
  kit: v.optional(v.picklist(DRUM_KITS)),
  variations: v.pipe(v.array(variation), v.minLength(1)),
})

export type StyleEntry = v.InferOutput<typeof styleSchema>
export type StyleVariationEntry = v.InferOutput<typeof variation>
export type DrumGridEntry = v.InferOutput<typeof drumGrid>

export const parseStyle = (id: string, body: unknown): Parsed<StyleEntry> =>
  parseRow(styleSchema, id, body)
