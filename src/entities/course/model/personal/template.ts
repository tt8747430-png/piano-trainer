import { COVER_PAINTS, COVER_PICTURES } from '@piano/ui/music'
import * as v from 'valibot'

import { parseLesson, type Lesson } from '@/entities/lesson/@x/course'
import { contentOfKind, contentRow, perContentRevision } from '@/shared/api/content'
import { filledText, list, parseRow, writtenText, type Parsed } from '@/shared/lib/schema'

export const templateSchema = v.strictObject({
  id: filledText,
  title: writtenText,
  line: writtenText,
  look: v.strictObject({
    picture: v.picklist(COVER_PICTURES),
    paint: v.picklist(COVER_PAINTS),
  }),
  lessons: list(filledText),
})

type TemplateRecord = v.InferOutput<typeof templateSchema>

export interface CourseTemplate extends Omit<TemplateRecord, 'lessons'> {
  readonly lessons: readonly Lesson[]
}

export const parseTemplate = (id: string, body: unknown): Parsed<TemplateRecord> =>
  parseRow(templateSchema, id, body)

const templateLesson = (templateId: string, id: string): Lesson | undefined =>
  contentRow('lesson', `${templateId}/${id}`, (body) => parseLesson(id, body))

export const courseTemplates = perContentRevision((): readonly CourseTemplate[] =>
  contentOfKind('template', parseTemplate).map((template) => ({
    ...template,
    lessons: template.lessons.flatMap((lesson) => templateLesson(template.id, lesson) ?? []),
  })),
)
