import type { LocalText } from '@piano/ui/lib'
import { LEVEL_PAINT } from '@piano/ui'
import type { CoverLook } from '@piano/ui/music'
import type { About, Lesson } from '@/entities/lesson/@x/course'
import type { PieceId } from '@/entities/piece/@x/course'
import {
  courseLessonStepId,
  lessonStepId,
  stageRank,
  type Stage,
  type StepId,
} from '@/entities/step/@x/course'

import type { CourseRecord } from './course-schema'

export { COURSE_WEEKS, type CourseRecord } from './course-schema'

type CourseLessonsAre = 'contained' | 'gathered'

export interface CourseShelf {
  readonly key: string
  readonly name: LocalText
}

export interface Course {
  readonly id: string
  readonly lessonsAre: CourseLessonsAre
  readonly shelf?: string
  readonly stage?: Stage
  readonly look: CoverLook
  readonly title: LocalText
  readonly line: LocalText
  readonly summary: LocalText
  readonly weeks?: number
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
  readonly shelf: string
  readonly stage: Stage
  readonly weeks: number
}

export const isWholeCourse = (record: CourseRecord): record is WholeCourseRecord =>
  record.lessons !== undefined &&
  record.line !== undefined &&
  record.shelf !== undefined &&
  record.stage !== undefined &&
  record.weeks !== undefined

export const levelLook = (stage: Stage): CoverLook => ({
  picture: 'book',
  paint: LEVEL_PAINT[stageRank(stage)],
})

export const blankCourse = (id: string, shelf: CourseShelf): Course => ({
  id,
  lessonsAre: 'contained',
  look: levelLook('beginner'),
  shelf: shelf.key,
  stage: 'beginner',
  title: { en: '', ru: '' },
  line: { en: '', ru: '' },
  summary: { en: '', ru: '' },
  weeks: 4,
  lessons: [],
  songs: [],
})

export const courseLessonStep = (
  course: Pick<Course, 'id' | 'lessonsAre'>,
  lessonId: string,
): StepId =>
  course.lessonsAre === 'contained'
    ? courseLessonStepId(course.id, lessonId)
    : lessonStepId(lessonId)
