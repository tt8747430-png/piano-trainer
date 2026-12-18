import { FOLDER_PAINTS, isFolderPicture, type FolderLook } from '@/entities/library/@x/course'
import type { Locale, LocalText } from '@/shared/i18n'
import { isOneOf, isRecord } from '@/shared/lib'

export type PersonalLessonId = `lesson-${number}`
export type PersonalCourseId = `course-${number}`

export interface PersonalCourse {
  readonly id: PersonalCourseId
  readonly title: LocalText
  readonly summary: LocalText
  readonly look: FolderLook
  readonly shelf: string | null
  readonly lessons: readonly string[]
}

export const ITEM_NAME_MAX = 80
const COURSE_SUMMARY_MAX = 200
export const MOST_PERSONAL_ITEMS = 200

export const DEFAULT_COURSE_LOOK: FolderLook = { picture: 'book', paint: 'sky' }

const PERSONAL_LESSON = /^lesson-[1-9]\d*$/
const PERSONAL_COURSE = /^course-[1-9]\d*$/

export const isPersonalLessonId = (value: unknown): value is PersonalLessonId =>
  typeof value === 'string' && PERSONAL_LESSON.test(value)
export const isPersonalCourseId = (value: unknown): value is PersonalCourseId =>
  typeof value === 'string' && PERSONAL_COURSE.test(value)

export const personalLessonId = (number: number): PersonalLessonId => `lesson-${number}`
export const personalCourseId = (number: number): PersonalCourseId => `course-${number}`

export const personalNumber = (id: string): number => Number(id.slice(id.lastIndexOf('-') + 1))

const SAVED_LESSON = /^own-lesson-([1-9]\d*)$/
const SAVED_COURSE = /^own-course-([1-9]\d*)$/

export function renameLesson(id: string): string {
  const number = SAVED_LESSON.exec(id)?.[1]
  return number === undefined ? id : personalLessonId(Number(number))
}

export function renameCourse(id: string): string {
  const number = SAVED_COURSE.exec(id)?.[1]
  return number === undefined ? id : personalCourseId(Number(number))
}

export function keptName(name: string): string | null {
  const kept = name.trim()
  return kept.length > 0 && kept.length <= ITEM_NAME_MAX ? kept : null
}

const isPaint = isOneOf(FOLDER_PAINTS)

export function courseLook(value: unknown): FolderLook {
  if (!isRecord(value)) return DEFAULT_COURSE_LOOK
  const { picture, paint } = value
  return isFolderPicture(picture) && isPaint(paint) ? { picture, paint } : DEFAULT_COURSE_LOOK
}

export const bothLanguages = (name: string): LocalText => ({ en: name, ru: name })

export const inLocale = (text: LocalText, locale: Locale, words: string): LocalText => ({
  ...text,
  [locale]: words,
})

export function keptText(value: unknown, keep: (text: string) => string | null): LocalText | null {
  if (!isRecord(value)) return null
  const en = typeof value['en'] === 'string' ? keep(value['en']) : null
  const ru = typeof value['ru'] === 'string' ? keep(value['ru']) : null
  return en === null || ru === null ? null : { en, ru }
}

export const keptSummary = (summary: string): string => summary.trim().slice(0, COURSE_SUMMARY_MAX)
