import { keptContent } from '@/shared/api/content'
import type { PieceId } from '@/entities/piece'
import { courseLessonStepId, type Stage, type StepId } from '@/entities/step'
import { readAbout, updatesLesson, type About, type Lesson } from '@/entities/lesson'
import { COURSES } from '../content'
import { COURSE_ORDER_ID, inCourseOrder, isCourseOrder } from './order'
import { isWholeCourse, updatesCourse, type Course, type Shelf } from './types'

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
      const body = kept.body('lesson', `${courseId}/${id}`)
      if (updatesLesson(id, body)) return [body]
      const builtIn = own.get(id)
      return builtIn ? [builtIn] : []
    })
  const own = COURSES.map((course) => {
    const record = kept.body('course', course.id)
    const renamed = updatesCourse(course.id, record)
    const lessonsById = new Map(course.lessons.map((lesson) => [lesson.id, lesson]))
    const ids = renamed && record.lessons ? record.lessons : [...lessonsById.keys()]
    const lessons = lessonsOf(course.id, ids, lessonsById)
    const relessoned =
      lessons.length !== course.lessons.length ||
      lessons.some((lesson, i) => lesson !== course.lessons[i])
    if (!renamed && !relessoned) return course
    return {
      ...course,
      ...(renamed
        ? {
            title: record.title,
            summary: record.summary,
            line: record.line ?? course.line,
            shelf: record.shelf ?? course.shelf,
            stage: record.stage ?? course.stage,
            weeks: record.weeks ?? course.weeks,
            ...(record.about ? { about: readAbout(record.about) } : {}),
          }
        : {}),
      ...(relessoned ? { lessons } : {}),
    }
  })
  const builtIn = new Set(COURSES.map((course) => course.id))
  const made = kept.ids('course').flatMap((id): Course[] => {
    const record = kept.body('course', id)
    if (builtIn.has(id) || !updatesCourse(id, record) || !isWholeCourse(record)) return []
    const { title, line, summary, shelf, stage, weeks } = record
    const lessons = lessonsOf(id, record.lessons, new Map())
    const about = record.about ? readAbout(record.about) : undefined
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
  const order = kept.body('catalog', COURSE_ORDER_ID)
  const courses = inCourseOrder([...own, ...made], isCourseOrder(order) ? order : undefined)
  built = {
    revision: kept.revision,
    courses,
    index: new Map(courses.map((course) => [course.id, course])),
  }
  return built
}

export const courseById = (id: string): Course | undefined => catalog().index.get(id)

export const allCourses = (): readonly Course[] => catalog().courses

export function coursesAbout(): About | undefined {
  const order = keptContent().body('catalog', COURSE_ORDER_ID)
  return isCourseOrder(order) && order.about ? readAbout(order.about) : undefined
}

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

export const previousCourseLesson = (place: CourseLessonPlace): Lesson | undefined =>
  place.n > 1 ? place.course.lessons[place.n - 2] : undefined

export const courseStepIds = (course: Course): readonly StepId[] => [
  ...course.lessons.map((lesson) => courseLessonStepId(course.id, lesson.id)),
  ...course.songs.map((id): StepId => `piece:${id}`),
]

const COURSE_OF_PIECE = new Map(
  COURSES.flatMap((course) => course.songs.map((id): [PieceId, Course] => [id, course])),
)

export const pieceStage = (id: PieceId): Stage | undefined => COURSE_OF_PIECE.get(id)?.stage
