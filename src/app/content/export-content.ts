import { BOOKS } from '@/entities/book'
import { CHORD_SHEET_SET } from '@/entities/chord-sheet'
import { COURSES, courseRecord } from '@/entities/course'
import { EXERCISES } from '@/entities/exercise'
import { JOURNEYS, LESSONS, type Lesson } from '@/entities/lesson'
import { OWN_COURSE_TEMPLATES, templateRecord } from '@/entities/own-lessons'
import { PATTERN_SHELVES, PATTERNS } from '@/entities/pattern'
import { PIECES, pieceRecordBody, pieceRecordMeta } from '@/entities/piece'
import { PROGRESSION_LIBRARY } from '@/entities/progression-library'
import { contentHash } from '@/shared/lib'
import { danglingLinks, parseContentRow, type ContentRow, type RowKind } from './content-rows'

interface ContentRecord {
  readonly kind: RowKind
  readonly id: string
  readonly version: string
  readonly meta: Readonly<Record<string, unknown>>
  readonly body: unknown
}

const record = (
  kind: ContentRecord['kind'],
  id: string,
  meta: ContentRecord['meta'],
  body: unknown,
): ContentRecord => ({ kind, id, version: contentHash(JSON.stringify(body)), meta, body })

const lessonMeta = (lesson: Lesson) => ({ title: lesson.title })

function bundledBodies(): readonly Omit<ContentRecord, 'version' | 'meta'>[] {
  return [
    ...PIECES.map((piece) => ({
      kind: 'piece' as const,
      id: piece.id,
      body: pieceRecordBody(piece),
    })),
    ...LESSONS.map((lesson) => ({ kind: 'lesson' as const, id: lesson.id, body: lesson })),
    ...COURSES.flatMap((course) =>
      course.lessons.map((lesson) => ({
        kind: 'lesson' as const,
        id: `${course.id}/${lesson.id}`,
        body: lesson,
      })),
    ),
    ...COURSES.map((course) => ({
      kind: 'course' as const,
      id: course.id,
      body: courseRecord(course),
    })),
    ...JOURNEYS.map((journey) => ({ kind: 'journey' as const, id: journey.id, body: journey })),
  ]
}

export function bundledVersions(): ReadonlyMap<string, string> {
  return new Map(
    bundledBodies().map(({ kind, id, body }) => [
      `${kind} ${id}`,
      contentHash(JSON.stringify(body)),
    ]),
  )
}

export function contentProblems(rows: readonly ContentRow[]): readonly string[] {
  const refused = rows.flatMap((row) => {
    const parsed = parseContentRow(row)
    return parsed.ok ? [] : [`${row.kind} ${row.id}: ${parsed.field} ${parsed.problem}`]
  })
  const dangling = danglingLinks(rows).map(
    ({ kind, id, field, to }) => `${kind} ${id}: ${field} links to ${to}, which is not there`,
  )
  return [...refused, ...dangling]
}

export function exportContent(): readonly ContentRecord[] {
  const records = [
    ...PIECES.map((piece) =>
      record('piece', piece.id, pieceRecordMeta(piece), pieceRecordBody(piece)),
    ),
    ...LESSONS.map((lesson) => record('lesson', lesson.id, lessonMeta(lesson), lesson)),
    ...COURSES.flatMap((course) =>
      course.lessons.map((lesson) =>
        record('lesson', `${course.id}/${lesson.id}`, lessonMeta(lesson), lesson),
      ),
    ),
    ...COURSES.map((course) =>
      record('course', course.id, { title: course.title }, courseRecord(course)),
    ),
    ...JOURNEYS.map((journey) => record('journey', journey.id, { title: journey.title }, journey)),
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
        record('lesson', `${template.id}/${lesson.id}`, lessonMeta(lesson), lesson),
      ),
    ),
    ...OWN_COURSE_TEMPLATES.map((template) =>
      record('template', template.id, { title: template.title }, templateRecord(template)),
    ),
  ]
  const problems = contentProblems(records)
  if (problems.length > 0) throw new Error(`Content is refused:\n${problems.join('\n')}`)
  return records
}
