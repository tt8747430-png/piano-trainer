import { useMemo } from 'react'
import {
  courseRecord,
  parseCourseRecord,
  parseCourseRecordDraft,
  type Course,
  type CourseRecord,
} from '@/entities/course'
import { readParsed, useContentDraft, type DraftSpec } from './use-content-draft'

export function useCourseDraft(course: Course) {
  const spec = useMemo<DraftSpec<CourseRecord>>(
    () => ({
      kind: 'course',
      id: course.id,
      read: (body) => readParsed(parseCourseRecordDraft(course.id, body)),
      publishable: (value) => parseCourseRecord(course.id, value).ok,
      write: (value) => ({ body: value, meta: { title: value.title } }),
      fallback: courseRecord(course),
    }),
    [course],
  )
  return useContentDraft(spec)
}
