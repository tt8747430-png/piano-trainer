import type { LearnerCoursesStore } from '@/entities/course'
import type { ProgressStore } from '@/entities/progress'
import { lessonStepId } from '@/entities/step'
import {
  deleteDeviceCourse,
  deleteDeviceLesson,
  restoreDeviceCourse,
  restoreDeviceLesson,
  type DeletedCourse,
  type DeletedLesson,
} from '@/features/manage-items'
import { resetSteps, restoreSteps } from '@/features/progress'

export interface DeletedOwn {
  readonly lessons: readonly DeletedLesson[]
  readonly courses: readonly DeletedCourse[]
  readonly undo: () => void
}

export function deleteDeviceItems(
  store: LearnerCoursesStore,
  progress: ProgressStore,
  ids: { readonly lessons?: readonly string[]; readonly courses?: readonly string[] },
): DeletedOwn | null {
  const courses = (ids.courses ?? []).flatMap((id) => deleteDeviceCourse(store, id) ?? [])
  const lessons = (ids.lessons ?? []).flatMap((id) => deleteDeviceLesson(store, id) ?? [])
  if (lessons.length + courses.length === 0) return null
  const forgotten = resetSteps(
    progress,
    lessons.map(({ lesson }) => lessonStepId(lesson.id)),
  )
  return {
    lessons,
    courses,
    undo: () => {
      for (const lesson of lessons.toReversed()) restoreDeviceLesson(store, lesson)
      for (const course of courses.toReversed()) restoreDeviceCourse(store, course)
      restoreSteps(progress, forgotten)
    },
  }
}
