import { useMemo } from 'react'
import { useDeviceCourses } from './learner/context'
import { learnerCourse, selectDeviceCourse, selectDeviceLessons } from './learner/selectors'
import { courseById } from './selectors'
import type { Course } from './types'

export function useCourse(id: string): Course | undefined {
  const record = useDeviceCourses(selectDeviceCourse(id))
  const lessons = useDeviceCourses(selectDeviceLessons)
  return useMemo(
    () => (record ? learnerCourse(record, lessons) : courseById(id)),
    [record, lessons, id],
  )
}
