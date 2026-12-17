import {
  COURSES,
  compileCatalog,
  compileCourse,
  courseRecord,
  decompileCourse,
} from '@/entities/course'
import {
  compileJourney,
  compileLesson,
  decompileJourney,
  decompileLesson,
  JOURNEYS,
  LESSONS,
} from '@/entities/lesson'
import type { ContentKind } from '@/shared/api/content'
import type { Catalogs, Written } from '@/shared/lib/content-source'
import type { Parsed } from '@/shared/lib/schema'

type SourceKind = Extract<ContentKind, 'lesson' | 'course' | 'journey' | 'catalog'>

export interface ContentSource extends Written {
  readonly kind: SourceKind
  readonly id: string
  readonly body: unknown
}

export function contentSources(): readonly ContentSource[] {
  return [
    ...LESSONS.map((lesson) => ({
      kind: 'lesson' as const,
      id: lesson.id,
      body: lesson,
      ...decompileLesson(lesson),
    })),
    ...COURSES.flatMap((course) =>
      course.lessons.map((lesson) => ({
        kind: 'lesson' as const,
        id: `${course.id}/${lesson.id}`,
        body: lesson,
        ...decompileLesson(lesson),
      })),
    ),
    ...COURSES.map((course) => {
      const record = courseRecord(course)
      return { kind: 'course' as const, id: course.id, body: record, ...decompileCourse(record) }
    }),
    ...JOURNEYS.map((journey) => ({
      kind: 'journey' as const,
      id: journey.id,
      body: journey,
      ...decompileJourney(journey),
    })),
  ]
}

const COMPILERS: Readonly<
  Record<SourceKind, (source: string, catalogs: Catalogs) => Parsed<unknown>>
> = {
  lesson: compileLesson,
  course: compileCourse,
  journey: compileJourney,
  catalog: compileCatalog,
}

export const compileSource = (
  kind: SourceKind,
  source: string,
  catalogs: Catalogs,
): Parsed<unknown> => COMPILERS[kind](source, catalogs)
