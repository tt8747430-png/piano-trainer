import { isRecord } from '@/shared/lib'
import { readAbout, type About, type Lesson } from '@/entities/lesson/@x/course'
import type { PieceId } from '@/entities/piece/@x/course'
import { isStage, type Stage } from '@/entities/step/@x/course'
import { isLocalText, isWrittenText, type LocalText } from '@/shared/i18n'

export const SHELVES = ['beginner', 'intermediate', 'technique', 'chords', 'method-books'] as const
export type Shelf = (typeof SHELVES)[number]

export interface Course {
  readonly id: string
  readonly shelf: Shelf
  readonly stage: Stage
  readonly title: LocalText
  readonly line: LocalText
  readonly summary: LocalText
  readonly weeks: number
  readonly lessons: readonly Lesson[]
  readonly songs: readonly PieceId[]
  readonly about?: About
}

export interface CourseRecord {
  readonly id: string
  readonly title: LocalText
  readonly summary: LocalText
  readonly line?: LocalText
  readonly lessons?: readonly string[]
  readonly shelf?: Shelf
  readonly stage?: Stage
  readonly weeks?: number
  readonly about?: About
}

export const courseRecord = ({
  id,
  title,
  line,
  summary,
  lessons,
  shelf,
  stage,
  weeks,
  about,
}: Course): CourseRecord => ({
  id,
  title,
  line,
  summary,
  lessons: lessons.map((lesson) => lesson.id),
  shelf,
  stage,
  weeks,
  ...(about ? { about } : {}),
})

const isShelf = (value: unknown): value is Shelf => SHELVES.some((shelf) => shelf === value)
export const COURSE_WEEKS: readonly number[] = Array.from({ length: 24 }, (_, i) => i + 1)

const isWeeks = (value: unknown): value is number =>
  typeof value === 'number' && COURSE_WEEKS.includes(value)

const isIdList = (value: unknown): value is readonly string[] =>
  Array.isArray(value) && value.every((id) => typeof id === 'string' && id.trim() !== '')

export function isCourseRecord(id: string, body: unknown): body is CourseRecord {
  if (!isRecord(body)) return false
  const record = body
  return (
    record.id === id &&
    isLocalText(record.title) &&
    isLocalText(record.summary) &&
    (record.line === undefined || isLocalText(record.line)) &&
    (record.lessons === undefined || isIdList(record.lessons)) &&
    (record.shelf === undefined || isShelf(record.shelf)) &&
    (record.stage === undefined || isStage(record.stage)) &&
    (record.weeks === undefined || isWeeks(record.weeks)) &&
    (record.about === undefined || readAbout(record.about) !== undefined)
  )
}

interface WholeCourseRecord extends CourseRecord {
  readonly line: LocalText
  readonly lessons: readonly string[]
  readonly shelf: Shelf
  readonly stage: Stage
  readonly weeks: number
}

export const isWholeCourse = (record: CourseRecord): record is WholeCourseRecord =>
  record.lessons !== undefined &&
  record.line !== undefined &&
  record.shelf !== undefined &&
  record.stage !== undefined &&
  record.weeks !== undefined

export function updatesCourse(id: string, body: unknown): body is CourseRecord {
  if (typeof body !== 'object' || body === null) return false
  return isCourseRecord(id, body) && isWrittenText(body.title) && isWrittenText(body.summary)
}

export const blankCourse = (id: string): Course => ({
  id,
  shelf: 'beginner',
  stage: 'beginner',
  title: { en: '', ru: '' },
  line: { en: '', ru: '' },
  summary: { en: '', ru: '' },
  weeks: 4,
  lessons: [],
  songs: [],
})
