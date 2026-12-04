import { useMemo } from 'react'
import {
  courseRecord,
  isCourseRecord,
  updatesCourse,
  type Course,
  type CourseRecord,
} from '@/entities/course'
import { useContentDraft, type DraftSpec } from './use-content-draft'

export function useCourseDraft(course: Course) {
  const spec = useMemo<DraftSpec<CourseRecord>>(
    () => ({
      kind: 'course',
      id: course.id,
      read: (body) => (isCourseRecord(course.id, body) ? body : undefined),
      publishable: (value) => updatesCourse(course.id, value),
      write: (value) => ({ body: value, meta: { title: value.title } }),
      fallback: courseRecord(course),
    }),
    [course],
  )
  return useContentDraft(spec)
}
