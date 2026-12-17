import { sectionsOf, sectionsSource } from '@/entities/lesson/@x/course'
import {
  readSource,
  writeSource,
  type Catalogs,
  type SourceDocument,
  type Written,
} from '@/shared/lib/content-source'
import type { Parsed } from '@/shared/lib/schema'
import {
  parseCourseOrder,
  parseCourseRecord,
  type CourseOrder,
  type CourseRecord,
} from './course-schema'

export function decompileCourse({ title, summary, line, about, ...front }: CourseRecord): Written {
  return writeSource({
    front,
    texts: { title, summary, ...(line ? { line } : {}) },
    body: sectionsSource(about ?? []),
  })
}

export const decompileCatalog = ({ courses, about }: CourseOrder): Written =>
  writeSource({ front: { courses }, texts: {}, body: sectionsSource(about ?? []) })

function bodyOf(source: string, catalogs: Catalogs): Parsed<Record<string, unknown>> {
  const read = readSource(source, catalogs)
  if (!read.ok) return read
  const { front, texts, body }: SourceDocument = read.value
  const about = sectionsOf(body)
  if (!about.ok) return about
  return {
    ok: true,
    value: { ...front, ...texts, ...(about.value.length > 0 ? { about: about.value } : {}) },
  }
}

export function compileCourse(source: string, catalogs: Catalogs): Parsed<CourseRecord> {
  const body = bodyOf(source, catalogs)
  if (!body.ok) return body
  const { id } = body.value
  return parseCourseRecord(typeof id === 'string' ? id : '', body.value)
}

export function compileCatalog(source: string, catalogs: Catalogs): Parsed<CourseOrder> {
  const body = bodyOf(source, catalogs)
  return body.ok ? parseCourseOrder(body.value) : body
}
