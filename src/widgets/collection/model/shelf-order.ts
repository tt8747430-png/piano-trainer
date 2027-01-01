import {
  allCourses,
  courseShelves,
  inCourseOrder,
  onShelves,
  type CourseOrder,
  type ShelvedCourses,
} from '@/entities/course'
import type { RowOrder } from '@piano/ui'

export function withShelves(order: CourseOrder, shelves: RowOrder): CourseOrder {
  const dragged = shelves.flatMap((shelf) => shelf.rows)
  const known = new Set(dragged)
  return { ...order, courses: [...dragged, ...order.courses.filter((id) => !known.has(id))] }
}

export const shelvesOf = (order: CourseOrder): readonly ShelvedCourses[] =>
  onShelves(inCourseOrder(allCourses(), order), courseShelves())
