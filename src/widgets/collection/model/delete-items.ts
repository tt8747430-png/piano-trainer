import type { CoursesStore } from '@/entities/course'
import type { ProgressStore } from '@/entities/progress'
import { lessonStepId } from '@/entities/step'
import {
  deleteCourse,
  deleteLesson,
  restoreCourse,
  restoreLesson,
  type DeletedCourse,
  type DeletedLesson,
} from '@/features/manage-items'
import { resetSteps, restoreSteps } from '@/features/progress'

export interface DeletedOwn {
  readonly lessons: readonly DeletedLesson[]
  readonly courses: readonly DeletedCourse[]
  readonly undo: () => void
}

export function deleteItems(
  store: CoursesStore,
  progress: ProgressStore,
  ids: { readonly lessons?: readonly string[]; readonly courses?: readonly string[] },
): DeletedOwn | null {
  const courses = (ids.courses ?? []).flatMap((id) => deleteCourse(store, id) ?? [])
  const lessons = (ids.lessons ?? []).flatMap((id) => deleteLesson(store, id) ?? [])
  if (lessons.length + courses.length === 0) return null
  const forgotten = resetSteps(
    progress,
    lessons.map(({ lesson }) => lessonStepId(lesson.id)),
  )
  return {
    lessons,
    courses,
    undo: () => {
      for (const lesson of lessons.toReversed()) restoreLesson(store, lesson)
      for (const course of courses.toReversed()) restoreCourse(store, course)
      restoreSteps(progress, forgotten)
    },
  }
}
