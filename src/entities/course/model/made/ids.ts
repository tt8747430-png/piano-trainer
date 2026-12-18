import { FOLDER_PAINTS, isFolderPicture, type FolderLook } from '@/entities/library/@x/course'
import type { LocalText } from '@/shared/i18n'
import { isOneOf, isRecord } from '@/shared/lib'

export type LearnerLessonId = `own-lesson-${number}`
export type LearnerCourseId = `own-course-${number}`

export interface OwnCourse {
  readonly id: LearnerCourseId
  readonly title: LocalText
  readonly line: LocalText
  readonly look: FolderLook
  readonly lessons: readonly string[]
}

export const ITEM_NAME_MAX = 80
export const COURSE_LINE_MAX = 200
export const MOST_DEVICE_ITEMS = 200

export const DEFAULT_COURSE_LOOK: FolderLook = { picture: 'book', paint: 'sky' }

const LEARNER_LESSON = /^own-lesson-[1-9]\d*$/
const LEARNER_COURSE = /^own-course-[1-9]\d*$/

export const isDeviceLessonId = (value: unknown): value is LearnerLessonId =>
  typeof value === 'string' && LEARNER_LESSON.test(value)
export const isDeviceCourseId = (value: unknown): value is LearnerCourseId =>
  typeof value === 'string' && LEARNER_COURSE.test(value)

export const learnerLessonId = (number: number): LearnerLessonId => `own-lesson-${number}`
export const learnerCourseId = (number: number): LearnerCourseId => `own-course-${number}`

export const learnerNumber = (id: string): number => Number(id.slice(id.lastIndexOf('-') + 1))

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

export function keptText(value: unknown, keep: (text: string) => string | null): LocalText | null {
  if (!isRecord(value)) return null
  const en = typeof value['en'] === 'string' ? keep(value['en']) : null
  const ru = typeof value['ru'] === 'string' ? keep(value['ru']) : null
  return en === null || ru === null ? null : { en, ru }
}

export const keptLine = (line: string): string => line.trim().slice(0, COURSE_LINE_MAX)
