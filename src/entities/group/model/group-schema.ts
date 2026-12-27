import { PAGE_PICTURE_IDS } from '@piano/ui/music'
import * as v from 'valibot'
import { contentOrder, filledText, parseRow, textFor, type Parsed } from '@/shared/lib/schema'
import { PAINTS } from '@piano/ui'

const SHELF_ICONS = ['hand', 'book'] as const

const GROUP_LISTS = [
  'progression-style',
  'style-family',
  'exercise-shelf',
  'exercise-group',
  'rh-figure-group',
  'lh-figure-group',
  'course-shelf',
] as const
export type GroupList = (typeof GROUP_LISTS)[number]

export const groupRowId = (of: GroupList, key: string): string => `${of}/${key}`

export const groupSchema = v.pipe(
  v.strictObject({
    id: filledText,
    of: v.picklist(GROUP_LISTS),
    order: contentOrder,
    name: textFor(true),
    shelf: v.optional(filledText),
    paint: v.optional(v.picklist(PAINTS)),
    picture: v.optional(v.picklist(PAGE_PICTURE_IDS)),
    icon: v.optional(v.picklist(SHELF_ICONS)),
  }),
  v.check(
    ({ id, of }) => id.startsWith(`${of}/`) && id.length > of.length + 1,
    'Expected the id to be the list and the key, as progression-style/jazz',
  ),
  v.check(
    ({ of, shelf }) => shelf === undefined || of === 'exercise-group',
    'Only an exercise group sits on a shelf',
  ),
  v.check(
    ({ of, paint }) =>
      (of === 'exercise-group' || of === 'exercise-shelf' || of === 'course-shelf') ===
      (paint !== undefined),
    'An exercise group or shelf, or a course shelf, has a paint, and only they do',
  ),
  v.check(
    ({ of, icon }) => (of === 'exercise-shelf') === (icon !== undefined),
    'An exercise shelf has an icon, and only it does',
  ),
  v.check(
    ({ of, picture }) => picture === undefined || of === 'exercise-shelf',
    'Only an exercise shelf has a picture',
  ),
)

export type GroupRow = v.InferOutput<typeof groupSchema>

export const parseGroup = (id: string, body: unknown): Parsed<GroupRow> =>
  parseRow(groupSchema, id, body)
