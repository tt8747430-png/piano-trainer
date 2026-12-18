import * as v from 'valibot'
import { contentOrder, filledText, parseRow, textFor, type Parsed } from '@/shared/lib/schema'

export const GROUP_LISTS = [
  'progression-style',
  'style-family',
  'exercise-shelf',
  'exercise-group',
  'rh-figure-group',
  'lh-figure-group',
] as const
export type GroupList = (typeof GROUP_LISTS)[number]

export const groupRowId = (of: GroupList, key: string): string => `${of}/${key}`

function groupSchemas(published: boolean) {
  return v.pipe(
    v.strictObject({
      id: filledText,
      of: v.picklist(GROUP_LISTS),
      order: contentOrder,
      name: textFor(published),
      shelf: v.optional(filledText),
    }),
    v.check(
      ({ id, of }) => id.startsWith(`${of}/`) && id.length > of.length + 1,
      'Expected the id to be the list and the key, as progression-style/jazz',
    ),
    v.check(
      ({ of, shelf }) => shelf === undefined || of === 'exercise-group',
      'Only an exercise group sits on a shelf',
    ),
  )
}

export const groupSchema = groupSchemas(true)
const draft = groupSchemas(false)

export type GroupRow = v.InferOutput<typeof groupSchema>

export const parseGroup = (id: string, body: unknown): Parsed<GroupRow> =>
  parseRow(groupSchema, id, body)

export const parseGroupDraft = (id: string, body: unknown): Parsed<GroupRow> =>
  parseRow(draft, id, body)
