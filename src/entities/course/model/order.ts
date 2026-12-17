import { inListedOrder } from '@/shared/lib'
import type { CourseOrder } from './course-schema'

export const COURSE_ORDER_ID = 'courses'

export const inCourseOrder = <C extends { readonly id: string }>(
  courses: readonly C[],
  order: CourseOrder | undefined,
): readonly C[] => (order ? inListedOrder(courses, order.courses) : courses)
