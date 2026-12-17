import {
  compileCatalog,
  compileCourse,
  decompileCatalog,
  decompileCourse,
  parseCourseOrder,
  parseCourseRecord,
  type CourseOrder,
  type CourseRecord,
} from '@/entities/course'
import {
  compileJourney,
  compileLesson,
  decompileJourney,
  decompileLesson,
  parseJourney,
  parseLesson,
  type Journey,
  type Lesson,
} from '@/entities/lesson'
import { isTextKind, type TextKind } from '@/shared/api/content-sources'
import type { Catalogs, Written } from '@/shared/lib/content-source'
import type { Parsed } from '@/shared/lib/schema'

interface TextRow {
  readonly kind: string
  readonly id: string
  readonly body: unknown
}

export interface ContentSource extends Written {
  readonly kind: TextKind
  readonly id: string
  readonly body: unknown
}

const ownId = (id: string) => id.slice(id.lastIndexOf('/') + 1)

function written<T>(parsed: Parsed<T>, decompile: (value: T) => Written): Parsed<Written> {
  return parsed.ok ? { ok: true, value: decompile(parsed.value) } : parsed
}

export function decompileText(kind: TextKind, id: string, body: unknown): Parsed<Written> {
  switch (kind) {
    case 'lesson':
      return written(parseLesson(ownId(id), body), decompileLesson)
    case 'course':
      return written(parseCourseRecord(id, body), decompileCourse)
    case 'journey':
      return written(parseJourney(id, body), decompileJourney)
    case 'catalog':
      return written(parseCourseOrder(body), decompileCatalog)
  }
}

function sourceOf({ kind, id, body }: TextRow): readonly ContentSource[] {
  if (!isTextKind(kind) || kind === 'catalog') return []
  const read = decompileText(kind, id, body)
  if (!read.ok) throw new Error(`${kind} ${id} is refused at ${read.field}: ${read.problem}`)
  return [{ kind, id, body, ...read.value }]
}

export const contentSources = (rows: readonly TextRow[]): readonly ContentSource[] =>
  rows.flatMap(sourceOf)

export type Compiled =
  | { readonly kind: 'lesson'; readonly value: Lesson }
  | { readonly kind: 'course'; readonly value: CourseRecord }
  | { readonly kind: 'journey'; readonly value: Journey }
  | { readonly kind: 'catalog'; readonly value: CourseOrder }

function compiledAs<K extends TextKind, T>(
  kind: K,
  read: Parsed<T>,
): Parsed<{ readonly kind: K; readonly value: T }> {
  return read.ok ? { ok: true, value: { kind, value: read.value } } : read
}

export function compiledText(kind: TextKind, source: string, catalogs: Catalogs): Parsed<Compiled> {
  switch (kind) {
    case 'lesson':
      return compiledAs(kind, compileLesson(source, catalogs))
    case 'course':
      return compiledAs(kind, compileCourse(source, catalogs))
    case 'journey':
      return compiledAs(kind, compileJourney(source, catalogs))
    case 'catalog':
      return compiledAs(kind, compileCatalog(source, catalogs))
  }
}

export function compileText(kind: TextKind, source: string, catalogs: Catalogs): Parsed<unknown> {
  const read = compiledText(kind, source, catalogs)
  return read.ok ? { ok: true, value: read.value.value } : read
}
