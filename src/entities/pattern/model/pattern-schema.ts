import * as v from 'valibot'
import { contentOrder, filledText, parseRow, textFor, type Parsed } from '@/shared/lib/schema'
import { METHOD_CODES, PATTERN_ROLES } from './types'

function patternSchemas(published: boolean) {
  const text = textFor(published)
  return v.strictObject({
    id: filledText,
    order: contentOrder,
    defaultFor: v.optional(v.picklist(PATTERN_ROLES)),
    group: filledText,
    name: text,
    idea: text,
    description: v.optional(text),
    rh: filledText,
    lh: filledText,
    method: v.optional(v.strictObject({ code: v.picklist(METHOD_CODES), label: text })),
  })
}

const published = patternSchemas(true)
const drafted = patternSchemas(false)

export const patternSchema = published

export type PatternEntry = v.InferOutput<typeof published>

export const parsePattern = (id: string, body: unknown): Parsed<PatternEntry> =>
  parseRow(published, id, body)

export const parsePatternDraft = (id: string, body: unknown): Parsed<PatternEntry> =>
  parseRow(drafted, id, body)
