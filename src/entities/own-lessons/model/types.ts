import { FOLDER_PAINTS, isFolderPicture, type FolderLook } from '@/entities/library/@x/own-lessons'
import type { Lesson } from '@/entities/lesson/@x/own-lessons'
import type { LocalText } from '@/shared/i18n'
import { isOneOf, isRecord } from '@/shared/lib'

export type OwnLessonId = `own-lesson-${number}`
export type OwnCourseId = `own-course-${number}`

export interface OwnLesson extends Lesson {
  readonly id: OwnLessonId
}

export interface OwnCourse {
  readonly id: OwnCourseId
  readonly title: LocalText
  readonly line: LocalText
  readonly look: FolderLook
  readonly lessons: readonly string[]
}

export const OWN_NAME_MAX = 80
export const OWN_LINE_MAX = 200
export const MOST_OWN = 200

export const OWN_COURSE_LOOK: FolderLook = { picture: 'book', paint: 'sky' }

const OWN_LESSON = /^own-lesson-[1-9]\d*$/
const OWN_COURSE = /^own-course-[1-9]\d*$/

export const isOwnLessonId = (value: unknown): value is OwnLessonId =>
  typeof value === 'string' && OWN_LESSON.test(value)
export const isOwnCourseId = (value: unknown): value is OwnCourseId =>
  typeof value === 'string' && OWN_COURSE.test(value)

export const ownLessonId = (number: number): OwnLessonId => `own-lesson-${number}`
export const ownCourseId = (number: number): OwnCourseId => `own-course-${number}`

export const ownNumber = (id: OwnLessonId | OwnCourseId): number =>
  Number(id.slice(id.lastIndexOf('-') + 1))

export function ownName(name: string): string | null {
  const kept = name.trim()
  return kept.length > 0 && kept.length <= OWN_NAME_MAX ? kept : null
}

const isPaint = isOneOf(FOLDER_PAINTS)

export function ownLook(value: unknown): FolderLook {
  if (!isRecord(value)) return OWN_COURSE_LOOK
  const { picture, paint } = value
  return isFolderPicture(picture) && isPaint(paint) ? { picture, paint } : OWN_COURSE_LOOK
}

export const ownTitle = (name: string): LocalText => ({ en: name, ru: name })

export function ownText(value: unknown, keep: (text: string) => string | null): LocalText | null {
  if (!isRecord(value)) return null
  const en = typeof value['en'] === 'string' ? keep(value['en']) : null
  const ru = typeof value['ru'] === 'string' ? keep(value['ru']) : null
  return en === null || ru === null ? null : { en, ru }
}

export const ownLine = (line: string): string => line.trim().slice(0, OWN_LINE_MAX)
