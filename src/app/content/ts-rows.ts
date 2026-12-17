import { BOOKS } from '@/entities/book'
import { CHORD_SHEET_SET } from '@/entities/chord-sheet'
import { EXERCISES } from '@/entities/exercise'
import { OWN_COURSE_TEMPLATES, templateRecord } from '@/entities/own-lessons'
import { PATTERN_SHELVES, PATTERNS } from '@/entities/pattern'
import { PROGRESSION_LIBRARY } from '@/entities/progression-library'
import type { ContentKind } from '@/shared/api/content'
import { contentHash } from '@/shared/lib'
import type { ContentRow, RowKind } from './content-rows'

export interface TsRecord extends ContentRow {
  readonly version: string
  readonly meta: Readonly<Record<string, unknown>>
}

export const record = (
  kind: RowKind,
  id: string,
  meta: TsRecord['meta'],
  body: unknown,
): TsRecord => ({
  kind,
  id,
  version: contentHash(JSON.stringify(body)),
  meta,
  body,
})

export const tsRows = (): readonly TsRecord[] => [
  ...PROGRESSION_LIBRARY.map((progression) =>
    record('progression', progression.id, { title: progression.name }, progression),
  ),
  ...PATTERNS.map((pattern) => record('pattern', pattern.id, { title: pattern.name }, pattern)),
  ...EXERCISES.map((exercise) =>
    record('exercise', exercise.id, { title: exercise.name }, exercise),
  ),
  ...BOOKS.map((book) => record('collection', book.id, { title: book.title }, book)),
  ...PATTERN_SHELVES.map((shelf) => record('collection', shelf.id, { title: shelf.name }, shelf)),
  record('collection', CHORD_SHEET_SET.id, {}, CHORD_SHEET_SET),
  ...OWN_COURSE_TEMPLATES.flatMap((template) =>
    template.lessons.map((lesson) =>
      record('lesson', `${template.id}/${lesson.id}`, { title: lesson.title }, lesson),
    ),
  ),
  ...OWN_COURSE_TEMPLATES.map((template) =>
    record('template', template.id, { title: template.title }, templateRecord(template)),
  ),
]

export function tsVersions(): (kind: ContentKind, id: string) => string | undefined {
  const versions = new Map(tsRows().map((row) => [`${row.kind} ${row.id}`, row.version]))
  return (kind, id) => versions.get(`${kind} ${id}`)
}
