import * as v from 'valibot'
import { aboutSchema } from '@/entities/lesson/@x/course'
import { STAGES } from '@/entities/step/@x/course'
import { filledText, list, parseRow, parseWith, textFor, type Parsed } from '@/shared/lib/schema'

export const SHELVES = ['beginner', 'intermediate', 'technique', 'chords', 'method-books'] as const
export const COURSE_WEEKS: readonly number[] = Array.from({ length: 24 }, (_, i) => i + 1)

const weeks = v.pipe(
  v.number(),
  v.check((count) => COURSE_WEEKS.includes(count), 'Expected a whole number of weeks from 1 to 24'),
)

function courseSchemas(published: boolean) {
  const text = textFor(published)
  const about = v.optional(published ? aboutSchema.published : aboutSchema.drafted)
  const record = v.strictObject({
    id: v.string(),
    title: text,
    summary: text,
    line: v.optional(text),
    lessons: v.optional(list(filledText)),
    songs: v.optional(list(filledText)),
    shelf: v.optional(v.picklist(SHELVES)),
    stage: v.optional(v.picklist(STAGES)),
    weeks: v.optional(weeks),
    about,
  })
  const order = v.strictObject({ courses: list(v.string()), about })
  return { record, order }
}

const published = courseSchemas(true)
const drafted = courseSchemas(false)

export const courseRecordSchema = published.record
export const courseOrderSchema = published.order

export type CourseRecord = v.InferOutput<typeof published.record>
export type CourseOrder = v.InferOutput<typeof published.order>

export const parseCourseRecord = (id: string, body: unknown): Parsed<CourseRecord> =>
  parseRow(published.record, id, body)

export const parseCourseRecordDraft = (id: string, body: unknown): Parsed<CourseRecord> =>
  parseRow(drafted.record, id, body)

export const parseCourseOrder = (body: unknown): Parsed<CourseOrder> =>
  parseWith(published.order, body)

export const parseCourseOrderDraft = (body: unknown): Parsed<CourseOrder> =>
  parseWith(drafted.order, body)
