import { useMemo } from 'react'
import { allCourses, COURSE_ORDER_ID, isCourseOrder, type CourseOrder } from '@/entities/course'
import { useContentDraft, type DraftSpec } from './use-content-draft'

export function useCourseOrderDraft() {
  const spec = useMemo<DraftSpec<CourseOrder>>(
    () => ({
      kind: 'catalog',
      id: COURSE_ORDER_ID,
      read: (body) => (isCourseOrder(body) ? body : undefined),
      write: (value) => ({ body: value, meta: {} }),
      fallback: { courses: allCourses().map((course) => course.id) },
    }),
    [],
  )
  return useContentDraft(spec)
}
