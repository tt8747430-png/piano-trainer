import { keptContent } from '@/shared/api/content'
import type { PieceId } from '@/entities/piece/@x/course'
import { courseLessonStepId, type Stage, type StepId } from '@/entities/step/@x/course'
import { parseLesson, type About, type Lesson } from '@/entities/lesson/@x/course'
import { COURSES } from '../content'
import { parseCourseOrder, parseCourseRecord } from './course-schema'
import { COURSE_ORDER_ID, inCourseOrder } from './order'
import { isWholeCourse, type Course, type Shelf } from './types'

let built: {
  revision: number
  courses: readonly Course[]
  index: ReadonlyMap<string, Course>
} = {
  revision: -1,
  courses: COURSES,
  index: new Map(COURSES.map((course) => [course.id, course])),
}

function catalog(): typeof built {
  const kept = keptContent()
  if (kept.revision === built.revision) return built
  const lessonsOf = (courseId: string, ids: readonly string[], own: ReadonlyMap<string, Lesson>) =>
    ids.flatMap((id) => {
      const lesson =
        kept.read('lesson', `${courseId}/${id}`, (body) => parseLesson(id, body)) ?? own.get(id)
      return lesson ? [lesson] : []
    })
  const own = COURSES.map((course) => {
    const record = kept.read('course', course.id, (body) => parseCourseRecord(course.id, body))
    const lessonsById = new Map(course.lessons.map((lesson) => [lesson.id, lesson]))
    const ids = record?.lessons ?? [...lessonsById.keys()]
    const lessons = lessonsOf(course.id, ids, lessonsById)
    const relessoned =
      lessons.length !== course.lessons.length ||
      lessons.some((lesson, i) => lesson !== course.lessons[i])
    if (!record && !relessoned) return course
    return {
      ...course,
      ...(record
        ? {
            title: record.title,
            summary: record.summary,
            line: record.line ?? course.line,
            shelf: record.shelf ?? course.shelf,
            stage: record.stage ?? course.stage,
            weeks: record.weeks ?? course.weeks,
            ...(record.about ? { about: record.about } : {}),
          }
        : {}),
      ...(relessoned ? { lessons } : {}),
    }
  })
  const builtIn = new Set(COURSES.map((course) => course.id))
  const made = kept.ids('course').flatMap((id): Course[] => {
    if (builtIn.has(id)) return []
    const record = kept.read('course', id, (body) => parseCourseRecord(id, body))
    if (!record || !isWholeCourse(record)) return []
    const { title, line, summary, shelf, stage, weeks, about } = record
    const lessons = lessonsOf(id, record.lessons, new Map())
    return [
      {
        id,
        title,
        line,
        summary,
        shelf,
        stage,
        weeks,
        lessons,
        songs: [],
        ...(about ? { about } : {}),
      },
    ]
  })
  const order = kept.read('catalog', COURSE_ORDER_ID, parseCourseOrder)
  const courses = inCourseOrder([...own, ...made], order)
  built = {
    revision: kept.revision,
    courses,
    index: new Map(courses.map((course) => [course.id, course])),
  }
  return built
}

export const courseById = (id: string): Course | undefined => catalog().index.get(id)

export const allCourses = (): readonly Course[] => catalog().courses

export const coursesAbout = (): About | undefined =>
  keptContent().read('catalog', COURSE_ORDER_ID, parseCourseOrder)?.about

export const courseIds = (): readonly string[] => [...catalog().index.keys()]

export const coursesOn = (shelf: Shelf): readonly Course[] =>
  catalog().courses.filter((course) => course.shelf === shelf)

export interface CourseLessonPlace {
  readonly course: Course
  readonly lesson: Lesson
  readonly n: number
  readonly total: number
}

export function courseLesson(courseId: string, lessonId: string): CourseLessonPlace | undefined {
  const course = courseById(courseId)
  const at = course?.lessons.findIndex((lesson) => lesson.id === lessonId) ?? -1
  const lesson = course?.lessons[at]
  return course && lesson ? { course, lesson, n: at + 1, total: course.lessons.length } : undefined
}

export const nextCourseLesson = (place: CourseLessonPlace): Lesson | undefined =>
  place.course.lessons[place.n]

export const courseStepIds = (course: Course): readonly StepId[] => [
  ...course.lessons.map((lesson) => courseLessonStepId(course.id, lesson.id)),
  ...course.songs.map((id): StepId => `piece:${id}`),
]

const COURSE_OF_PIECE = new Map(
  COURSES.flatMap((course) => course.songs.map((id): [PieceId, Course] => [id, course])),
)

export const pieceStage = (id: PieceId): Stage | undefined => COURSE_OF_PIECE.get(id)?.stage
