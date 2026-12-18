import { useMemo } from 'react'
import { useCoursesState } from './learner/context'
import { resolveCourse, selectCourse, selectLessons } from './learner/selectors'
import { courseById } from './selectors'
import type { Course } from './types'

export function useCourse(id: string): Course | undefined {
  const record = useCoursesState(selectCourse(id))
  const lessons = useCoursesState(selectLessons)
  return useMemo(
    () => (record ? resolveCourse(record, lessons) : courseById(id)),
    [record, lessons, id],
  )
}
