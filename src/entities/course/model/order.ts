import type { CourseOrder } from './course-schema'

export const COURSE_ORDER_ID = 'courses'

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
