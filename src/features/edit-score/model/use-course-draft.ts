import { useMemo } from 'react'
import {
  courseRecord,
  isWholeCourse,
  parseCourseRecord,
  parseCourseRecordDraft,
  type Course,
  type CourseRecord,
} from '@/entities/course'
import { cellsTranslated, examplesRead } from '@/entities/lesson'
import { readParsed, useContentDraft, type DraftSpec } from './use-content-draft'

export function useCourseDraft(course: Course) {
  const spec = useMemo<DraftSpec<CourseRecord>>(
    () => ({
      kind: 'course',
      id: course.id,
      read: (body) => {
        const record = readParsed(parseCourseRecordDraft(course.id, body))
        return record && { ...record, line: record.line ?? course.line }
      },
      publishable: (value) => {
        const record = parseCourseRecord(course.id, value)
        return (
          record.ok &&
          isWholeCourse(record.value) &&
          cellsTranslated(record.value.about ?? []) &&
          examplesRead({ sections: record.value.about ?? [] })
        )
      },
      write: (value) => ({ body: value, meta: { title: value.title } }),
      fallback: courseRecord(course),
    }),
    [course],
  )
  return useContentDraft(spec)
}
