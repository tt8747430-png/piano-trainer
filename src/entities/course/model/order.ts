import { readAbout, type About } from '@/entities/lesson/@x/course'
import { isRecord } from '@/shared/lib'

export interface CourseOrder {
  readonly courses: readonly string[]
  readonly about?: About
}

export const COURSE_ORDER_ID = 'courses'

export const isCourseOrder = (value: unknown): value is CourseOrder =>
  isRecord(value) &&
  Array.isArray(value.courses) &&
  value.courses.every((id) => typeof id === 'string') &&
  (value.about === undefined || readAbout(value.about) !== undefined)

export function inCourseOrder<C extends { readonly id: string }>(
  courses: readonly C[],
  order: CourseOrder | undefined,
): readonly C[] {
  if (!order) return courses
  const place = new Map(order.courses.map((id, at) => [id, at]))
  return courses
    .map((course, at) => ({ course, rank: place.get(course.id) ?? order.courses.length + at }))
    .sort((a, b) => a.rank - b.rank)
    .map(({ course }) => course)
}
