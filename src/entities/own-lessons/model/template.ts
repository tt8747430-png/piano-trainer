import * as v from 'valibot'
import { FOLDER_PAINTS, FOLDER_PICTURES } from '@/entities/library/@x/own-lessons'
import { parseLesson, type Lesson } from '@/entities/lesson/@x/own-lessons'
import {
  bundledContent,
  contentOfKind,
  keptContent,
  perContentRevision,
} from '@/shared/api/content'
import { filledText, list, parseRow, textFor, type Parsed } from '@/shared/lib/schema'

function templateSchemas(published: boolean) {
  const text = textFor(published)
  return v.strictObject({
    id: filledText,
    title: text,
    line: text,
    look: v.strictObject({
      picture: v.picklist(FOLDER_PICTURES),
      paint: v.picklist(FOLDER_PAINTS),
    }),
    lessons: list(filledText),
  })
}

const published = templateSchemas(true)
const drafted = templateSchemas(false)

export const templateSchema = published

export type TemplateRecord = v.InferOutput<typeof published>

export interface OwnCourseTemplate extends Omit<TemplateRecord, 'lessons'> {
  readonly lessons: readonly Lesson[]
}

export const templateRecord = ({ lessons, ...template }: OwnCourseTemplate): TemplateRecord => ({
  ...template,
  lessons: lessons.map((lesson) => lesson.id),
})

export const parseTemplate = (id: string, body: unknown): Parsed<TemplateRecord> =>
  parseRow(published, id, body)

export const parseTemplateDraft = (id: string, body: unknown): Parsed<TemplateRecord> =>
  parseRow(drafted, id, body)

const templateLesson = (templateId: string, id: string): Lesson | undefined => {
  const parse = (body: unknown) => parseLesson(id, body)
  const rowId = `${templateId}/${id}`
  return keptContent().read('lesson', rowId, parse) ?? bundledContent().read('lesson', rowId, parse)
}

export const ownCourseTemplates = perContentRevision((): readonly OwnCourseTemplate[] =>
  contentOfKind('template', parseTemplate).map((template) => ({
    ...template,
    lessons: template.lessons.flatMap((lesson) => templateLesson(template.id, lesson) ?? []),
  })),
)
