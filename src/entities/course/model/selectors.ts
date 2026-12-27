import { COVER_PAINTS } from '@piano/ui/music'
import { bundledContent, keptContent, perContentRevision } from '@/shared/api/content'
import type { PieceId } from '@/entities/piece/@x/course'
import type { Stage, StepId } from '@/entities/step/@x/course'
import { parseLesson, type About, type Lesson } from '@/entities/lesson/@x/course'
import { groupsOf } from '@/entities/group/@x/course'

import { parseCourseOrder, parseCourseRecord, type CourseOrder } from './course-schema'
import { COURSE_ORDER_ID, inCourseOrder } from './order'
import {
  courseLessonStep,
  isWholeCourse,
  type Course,
  type CourseRecord,
  type CourseShelf,
} from './types'

export const courseShelves = perContentRevision((): readonly CourseShelf[] =>
  groupsOf('course-shelf').map(({ key, name, paint }) => {
    const playlistPaint = COVER_PAINTS.find((each) => each === paint)
    if (!playlistPaint) throw new Error(`The course shelf "${key}" has no cover paint`)
    return { key, name, look: { picture: 'book', paint: playlistPaint } }
  }),
)

export const courseShelf = (key: string): CourseShelf | undefined =>
  courseShelves().find((shelf) => shelf.key === key)

const BUNDLED_COURSE_IDS: readonly string[] = bundledContent().ids('course')

export const isBundledCourse = (id: string): boolean => BUNDLED_COURSE_IDS.includes(id)

interface Catalog {
  readonly revision: number
  readonly bundled: ReturnType<typeof bundledContent>
  readonly courses: readonly Course[]
  readonly index: ReadonlyMap<string, Course>
  readonly stageOfPiece: ReadonlyMap<PieceId, Stage>
}

let built: Catalog | undefined

const readOrder = (): CourseOrder | undefined =>
  keptContent().read('catalog', COURSE_ORDER_ID, parseCourseOrder) ??
  bundledContent().read('catalog', COURSE_ORDER_ID, parseCourseOrder)

function catalog(): Catalog {
  const kept = keptContent()
  const bundled = bundledContent()
  if (built?.revision === kept.revision && built.bundled === bundled) return built
  const lessonOf = (courseId: string, id: string): Lesson | undefined => {
    const parse = (body: unknown) => parseLesson(id, body)
    const rowId = `${courseId}/${id}`
    return kept.read('lesson', rowId, parse) ?? bundled.read('lesson', rowId, parse)
  }
  const recordOf = (id: string): CourseRecord | undefined => {
    const parse = (body: unknown) => parseCourseRecord(id, body)
    const update = kept.read('course', id, parse)
    const base = bundled.read('course', id, parse)
    return base && update ? { ...base, ...update } : (update ?? base)
  }
  const ids = [...new Set([...BUNDLED_COURSE_IDS, ...kept.ids('course')])]
  const listed = ids.flatMap((id): Course[] => {
    const record = recordOf(id)
    if (!record || !isWholeCourse(record)) return []
    const { title, line, summary, shelf, stage, weeks, songs = [], about } = record
    const onShelf = courseShelf(shelf)
    if (!onShelf) return []
    const lessons = record.lessons.flatMap((lesson) => lessonOf(id, lesson) ?? [])
    return [
      {
        id,
        lessonsAre: 'contained' as const,
        look: onShelf.look,
        title,
        line,
        summary,
        shelf,
        stage,
        weeks,
        lessons,
        songs,
        ...(about ? { about } : {}),
      },
    ]
  })
  const courses = inCourseOrder(listed, readOrder())
  built = {
    revision: kept.revision,
    bundled,
    courses,
    index: new Map(courses.map((course) => [course.id, course])),
    stageOfPiece: new Map(
      courses.flatMap(({ songs, stage }) =>
        stage ? songs.map((id): [PieceId, Stage] => [id, stage]) : [],
      ),
    ),
  }
  return built
}

export const courseById = (id: string): Course | undefined => catalog().index.get(id)

export const allCourses = (): readonly Course[] => catalog().courses

export const coursesAbout = (): About | undefined => readOrder()?.about

export const courseIds = (): readonly string[] => [...catalog().index.keys()]

export interface ShelvedCourses {
  readonly shelf: CourseShelf
  readonly courses: readonly Course[]
}

export function onShelves(
  courses: readonly Course[],
  shelves: readonly CourseShelf[],
): readonly ShelvedCourses[] {
  const keys = new Set(shelves.map((shelf) => shelf.key))
  const first = shelves[0]?.key
  const shelfOf = (course: Course) =>
    course.shelf !== undefined && keys.has(course.shelf)
      ? course.shelf
      : course.lessonsAre === 'gathered'
        ? first
        : undefined
  return shelves.map((shelf) => ({
    shelf,
    courses: courses.filter((course) => shelfOf(course) === shelf.key),
  }))
}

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
  ...course.lessons.map((lesson) => courseLessonStep(course, lesson.id)),
  ...course.songs.map((id): StepId => `piece:${id}`),
]

export const pieceStage = (id: PieceId): Stage | undefined => catalog().stageOfPiece.get(id)
