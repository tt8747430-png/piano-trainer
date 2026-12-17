import * as v from 'valibot'
import { contentOrder, filledText, parseRow, textFor, type Parsed } from '@/shared/lib/schema'
import { LEFT_FIGURE_IDS, METHOD_CODES, PATTERN_ROLES, RIGHT_FIGURE_IDS } from './types'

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
    rh: v.picklist(RIGHT_FIGURE_IDS),
    lh: v.picklist(LEFT_FIGURE_IDS),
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
