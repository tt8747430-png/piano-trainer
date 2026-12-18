import { useCoursesRepository, type Courses } from '@/entities/course'
import { useLessonsRepository, type Lessons } from '@/entities/lesson'
import { useProgressStoreApi, type ProgressStore } from '@/entities/progress'
import { lessonStepId } from '@/entities/step'
import { resetSteps, restoreSteps } from '@/features/progress'

export interface Deleted {
  readonly lessons: number
  readonly courses: number
  readonly undo: () => void
}

export function deleteItems(
  repositories: { readonly lessons: Lessons; readonly courses: Courses },
  progress: ProgressStore,
  ids: { readonly lessons?: readonly string[]; readonly courses?: readonly string[] },
): Deleted | null {
  const courses = (ids.courses ?? []).flatMap(
    (id) => repositories.courses.editing(id)?.remove(id) ?? [],
  )
  const deletedLessons = (ids.lessons ?? []).flatMap((id) => {
    const putBack = repositories.lessons.editing(id)?.remove(id)
    return putBack ? [{ id, putBack }] : []
  })
  if (deletedLessons.length + courses.length === 0) return null
  const forgotten = resetSteps(
    progress,
    deletedLessons.map(({ id }) => lessonStepId(id)),
  )
  return {
    lessons: deletedLessons.length,
    courses: courses.length,
    undo: () => {
      for (const { putBack } of deletedLessons.toReversed()) putBack()
      for (const putBack of courses.toReversed()) putBack()
      restoreSteps(progress, forgotten)
    },
  }
}

export function useDeleteItems() {
  const lessons = useLessonsRepository()
  const courses = useCoursesRepository()
  const progress = useProgressStoreApi()
  return (ids: { readonly lessons?: readonly string[]; readonly courses?: readonly string[] }) =>
    deleteItems({ lessons, courses }, progress, ids)
}
