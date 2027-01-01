import * as v from 'valibot'
import { contentOrder, filledText, parseRow, writtenText, type Parsed } from '@/shared/lib/schema'
import { METHOD_CODES, PATTERN_ROLES } from './types'

export const patternSchema = v.strictObject({
  id: filledText,
  order: contentOrder,
  defaultFor: v.optional(v.picklist(PATTERN_ROLES)),
  group: filledText,
  name: writtenText,
  idea: writtenText,
  description: v.optional(writtenText),
  rh: filledText,
  lh: filledText,
  method: v.optional(v.strictObject({ code: v.picklist(METHOD_CODES), label: writtenText })),
})

export type PatternEntry = v.InferOutput<typeof patternSchema>

export const parsePattern = (id: string, body: unknown): Parsed<PatternEntry> =>
  parseRow(patternSchema, id, body)
