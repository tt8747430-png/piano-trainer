import { parseCourseOrder, parseCourseRecord } from '@/entities/course'
import { parseJourney, parseLesson, type Lesson, type LessonSection } from '@/entities/lesson'
import { parseMadeSong, parsePieceRecord } from '@/entities/piece'
import { parseProgression } from '@/entities/progression-library'
import type { ContentKind } from '@/shared/api/content'
import type { Parsed } from '@/shared/lib/schema'

export interface ContentRow {
  readonly kind: ContentKind
  readonly id: string
  readonly body: unknown
}

export interface DanglingLink {
  readonly kind: ContentKind
  readonly id: string
  readonly field: string
  readonly to: string
}

const ownId = (id: string) => id.slice(id.lastIndexOf('/') + 1)

function parsePieceRow(id: string, body: unknown): Parsed<unknown> {
  if (typeof body === 'object' && body !== null && 'collection' in body)
    return parseMadeSong(id, body)
  const parsed = parsePieceRecord(body)
  if (!parsed.ok || parsed.value.id === id) return parsed
  return { ok: false, field: 'id', problem: `Expected "${id}" but received "${parsed.value.id}"` }
}

const PARSERS: Readonly<Record<ContentKind, (id: string, body: unknown) => Parsed<unknown>>> = {
  piece: parsePieceRow,
  lesson: (id, body) => parseLesson(ownId(id), body),
  course: parseCourseRecord,
  journey: parseJourney,
  catalog: (_, body) => parseCourseOrder(body),
  progression: parseProgression,
}

export const parseContentRow = ({ kind, id, body }: ContentRow): Parsed<unknown> =>
  PARSERS[kind](id, body)

interface Link {
  readonly field: string
  readonly to: string
}

const sectionLinks = (sections: readonly LessonSection[], at: string): Link[] =>
  sections.flatMap((section, s) =>
    section.blocks.flatMap((block, b): Link[] => {
      const field = `${at}${s}.blocks.${b}`
      if (block.kind === 'pattern') return [{ field: `${field}.piece`, to: `piece ${block.piece}` }]
      if (block.kind !== 'link') return []
      const { target } = block
      if (target.opens === 'lesson')
        return [{ field: `${field}.target.lesson`, to: `lesson ${target.lesson}` }]
      if (target.opens === 'piece')
        return [{ field: `${field}.target.piece`, to: `piece ${target.piece}` }]
      return []
    }),
  )

const lessonLinks = (lesson: Lesson): Link[] => sectionLinks(lesson.sections, 'sections.')

function linksOf(row: ContentRow): Link[] {
  const { kind, id, body } = row
  switch (kind) {
    case 'lesson': {
      const lesson = parseLesson(ownId(id), body)
      return lesson.ok ? lessonLinks(lesson.value) : []
    }
    case 'journey': {
      const journey = parseJourney(id, body)
      if (!journey.ok) return []
      return journey.value.chapters.flatMap((chapter, c) =>
        chapter.steps.flatMap((step, s): Link[] =>
          step.kind === 'lesson'
            ? [{ field: `chapters.${c}.steps.${s}.lessonId`, to: `lesson ${step.lessonId}` }]
            : [],
        ),
      )
    }
    case 'course': {
      const course = parseCourseRecord(id, body)
      if (!course.ok) return []
      const { lessons = [], about = [] } = course.value
      return [
        ...lessons.map((lesson, n) => ({ field: `lessons.${n}`, to: `lesson ${id}/${lesson}` })),
        ...sectionLinks(about, 'about.'),
      ]
    }
    case 'catalog': {
      const order = parseCourseOrder(body)
      if (!order.ok) return []
      const { courses, about = [] } = order.value
      return [
        ...courses.map((course, n) => ({ field: `courses.${n}`, to: `course ${course}` })),
        ...sectionLinks(about, 'about.'),
      ]
    }
    case 'piece':
    case 'progression':
      return []
  }
}

export function danglingLinks(rows: readonly ContentRow[]): readonly DanglingLink[] {
  const present = new Set(rows.map((row) => `${row.kind} ${row.id}`))
  return rows.flatMap((row) =>
    linksOf(row)
      .filter((link) => !present.has(link.to))
      .map((link) => ({ kind: row.kind, id: row.id, ...link })),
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
