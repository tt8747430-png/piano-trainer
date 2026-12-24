import * as v from 'valibot'
import { filledText, list, parseRow, textFor, type Parsed } from '@/shared/lib/schema'

const DOCUMENT_IDS = ['guide', 'privacy', 'terms', 'credits', 'glossary'] as const
export type DocumentId = (typeof DOCUMENT_IDS)[number]

const text = textFor(true)

const section = v.strictObject({
  id: filledText,
  heading: text,
  text: v.optional(text),
  steps: v.optional(list(text)),
  everydayWordIn: v.optional(list(v.picklist(['en', 'ru']))),
})

const credit = v.strictObject({
  name: filledText,
  for: text,
  by: v.optional(filledText),
  licence: v.optional(text),
})

export const documentSchema = v.strictObject({
  id: v.picklist(DOCUMENT_IDS),
  updated: v.optional(v.pipe(v.string(), v.isoDate())),
  sections: list(section),
  credits: v.optional(list(credit)),
})

export type AppDocument = v.InferOutput<typeof documentSchema>
export type DocumentSection = AppDocument['sections'][number]
export const parseDocument = (id: string, body: unknown): Parsed<AppDocument> =>
  parseRow(documentSchema, id, body)
