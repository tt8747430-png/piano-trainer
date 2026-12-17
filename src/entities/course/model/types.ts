import type { About, Lesson } from '@/entities/lesson/@x/course'
import type { PieceId } from '@/entities/piece/@x/course'
import type { Stage } from '@/entities/step/@x/course'
import type { LocalText } from '@/shared/i18n'
import { SHELVES, type CourseRecord } from './course-schema'

export { COURSE_WEEKS, SHELVES, type CourseRecord } from './course-schema'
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

export const courseRecord = ({
  id,
  title,
  line,
  summary,
  lessons,
  shelf,
  stage,
  weeks,
  songs,
  about,
}: Course): CourseRecord => ({
  id,
  title,
  line,
  summary,
  lessons: lessons.map((lesson) => lesson.id),
  songs,
  shelf,
  stage,
  weeks,
  ...(about ? { about } : {}),
})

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
