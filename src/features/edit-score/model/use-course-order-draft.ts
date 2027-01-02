import { useMemo } from 'react'
import {
  allCourses,
  COURSE_ORDER_ID,
  parseCourseOrder,
  parseCourseOrderDraft,
  type CourseOrder,
} from '@/entities/course'
import { examplesRead } from '@/entities/lesson'
import { readParsed, useContentDraft, type DraftSpec } from './use-content-draft'

export function useCourseOrderDraft() {
  const spec = useMemo<DraftSpec<CourseOrder>>(
    () => ({
      kind: 'catalog',
      id: COURSE_ORDER_ID,
      read: (body) => readParsed(parseCourseOrderDraft(body)),
      publishable: (value) =>
        parseCourseOrder(value).ok && examplesRead({ sections: value.about ?? [] }),
      write: (value) => ({ body: value, meta: {} }),
      fallback: { courses: allCourses().map((course) => course.id) },
    }),
    [],
  )
  return useContentDraft(spec)
}
