import { useMemo } from 'react'
import { useDeviceCourses } from './device/context'
import { deviceCourse, selectDeviceCourse, selectDeviceLessons } from './device/selectors'
import { courseById } from './selectors'
import type { Course } from './types'

export function useCourse(id: string): Course | undefined {
  const record = useDeviceCourses(selectDeviceCourse(id))
  const lessons = useDeviceCourses(selectDeviceLessons)
  return useMemo(
    () => (record ? deviceCourse(record, lessons) : courseById(id)),
    [record, lessons, id],
  )
}
