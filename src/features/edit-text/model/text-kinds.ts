import { lastPart } from '@/shared/lib'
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
  unreadExample,
  type Journey,
  type Lesson,
} from '@/entities/lesson'
import { isTextKind, type TextKind } from '@/shared/api/content-sources'
import type { Catalogs, Written } from '@/shared/lib/content-source'
import { refused as refusedAt, type Parsed } from '@/shared/lib/schema'
import { firstDifference } from './first-difference'

interface TextRow {
  readonly kind: string
  readonly id: string
  readonly body: unknown
}

interface ContentSource extends Written {
  readonly kind: TextKind
  readonly id: string
  readonly body: unknown
}

function written<T>(parsed: Parsed<T>, decompile: (value: T) => Written): Parsed<Written> {
  return parsed.ok ? { ok: true, value: decompile(parsed.value) } : parsed
}

export function decompileText(kind: TextKind, id: string, body: unknown): Parsed<Written> {
  switch (kind) {
    case 'lesson':
      return written(parseLesson(lastPart(id), body), decompileLesson)
    case 'course':
      return written(parseCourseRecord(id, body), decompileCourse)
    case 'journey':
      return written(parseJourney(id, body), decompileJourney)
    case 'catalog':
      return written(parseCourseOrder(body), decompileCatalog)
  }
}

interface RefusedSource {
  readonly kind: TextKind
  readonly id: string
  readonly problem: string
}

interface ContentSources {
  readonly sources: readonly ContentSource[]
  readonly refused: readonly RefusedSource[]
}

const shownValue = (value: unknown): string => {
  const text = JSON.stringify(value) ?? String(value)
  return text.length > 120 ? `${text.slice(0, 117)}...` : text
}

function sourceOf({ kind, id, body }: TextRow): ContentSource | RefusedSource | null {
  if (!isTextKind(kind)) return null
  const read = decompileText(kind, id, body)
  if (!read.ok) return { kind, id, problem: `not read at ${read.field}: ${read.problem}` }
  const compiled = compileText(kind, read.value.source, { ru: read.value.catalog })
  if (!compiled.ok)
    return { kind, id, problem: `its source is refused at ${compiled.field}: ${compiled.problem}` }
  const parted = firstDifference(body, compiled.value)
  if (parted)
    return {
      kind,
      id,
      problem: `compiles back otherwise at ${parted.at}: ${shownValue(parted.was)} became ${shownValue(parted.now)}`,
    }
  return { kind, id, body, ...read.value }
}

export function contentSources(
  rows: readonly TextRow[],
  kinds: readonly TextKind[] = ['lesson', 'course', 'journey'],
): ContentSources {
  const sources: ContentSource[] = []
  const refused: RefusedSource[] = []
  for (const row of rows) {
    if (!kinds.some((kind) => kind === row.kind)) continue
    const found = sourceOf(row)
    if (found === null) continue
    if ('problem' in found) refused.push(found)
    else sources.push(found)
  }
  return { sources, refused }
}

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

function readable<T>(
  read: Parsed<T>,
  sectionsOf: (value: T) => Lesson['sections'] | undefined,
): Parsed<T> {
  const unread = read.ok ? unreadExample({ sections: sectionsOf(read.value) ?? [] }) : null
  if (unread === null) return read
  return refusedAt('example', unread === '' ? 'It is empty' : `"${unread}" cannot be read`)
}

export function compiledText(kind: TextKind, source: string, catalogs: Catalogs): Parsed<Compiled> {
  switch (kind) {
    case 'lesson':
      return compiledAs(
        kind,
        readable(compileLesson(source, catalogs), ({ sections }) => sections),
      )
    case 'course':
      return compiledAs(
        kind,
        readable(compileCourse(source, catalogs), ({ about }) => about),
      )
    case 'journey':
      return compiledAs(kind, compileJourney(source, catalogs))
    case 'catalog':
      return compiledAs(
        kind,
        readable(compileCatalog(source, catalogs), ({ about }) => about),
      )
  }
}

export function compileText(kind: TextKind, source: string, catalogs: Catalogs): Parsed<unknown> {
  const read = compiledText(kind, source, catalogs)
  return read.ok ? { ok: true, value: read.value.value } : read
}
