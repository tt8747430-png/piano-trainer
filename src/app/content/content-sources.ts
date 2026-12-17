import {
  compileCatalog,
  compileCourse,
  decompileCourse,
  parseCourseRecord,
} from '@/entities/course'
import {
  compileJourney,
  compileLesson,
  decompileJourney,
  decompileLesson,
  parseJourney,
  parseLesson,
} from '@/entities/lesson'
import type { ContentKind } from '@/shared/api/content'
import type { Catalogs, Written } from '@/shared/lib/content-source'
import type { Parsed } from '@/shared/lib/schema'
import type { ContentRow } from './content-rows'

type SourceKind = Extract<ContentKind, 'lesson' | 'course' | 'journey' | 'catalog'>

export interface ContentSource extends Written {
  readonly kind: SourceKind
  readonly id: string
  readonly body: unknown
}

const ownId = (id: string) => id.slice(id.lastIndexOf('/') + 1)

function readable<T>({ kind, id }: ContentRow, parsed: Parsed<T>): T {
  if (!parsed.ok) throw new Error(`${kind} ${id} is refused at ${parsed.field}: ${parsed.problem}`)
  return parsed.value
}

function sourceOf(row: ContentRow): readonly ContentSource[] {
  const { kind, id, body } = row
  switch (kind) {
    case 'lesson': {
      const lesson = readable(row, parseLesson(ownId(id), body))
      return [{ kind, id, body: lesson, ...decompileLesson(lesson) }]
    }
    case 'course': {
      const course = readable(row, parseCourseRecord(id, body))
      return [{ kind, id, body: course, ...decompileCourse(course) }]
    }
    case 'journey': {
      const journey = readable(row, parseJourney(id, body))
      return [{ kind, id, body: journey, ...decompileJourney(journey) }]
    }
    default:
      return []
  }
}

export const contentSources = (rows: readonly ContentRow[]): readonly ContentSource[] =>
  rows.flatMap(sourceOf)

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
