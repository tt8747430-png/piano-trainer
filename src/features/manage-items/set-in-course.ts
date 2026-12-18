import { type LearnerCoursesStore } from '@/entities/course'
import { saveDeviceCourse } from './save-course'

export function setInCourse(
  store: LearnerCoursesStore,
  id: string,
  lessonId: string,
  inIt: boolean,
): boolean {
  const course = store.getState().courses.find((each) => each.id === id)
  if (!course || course.lessons.includes(lessonId) === inIt) return false
  const lessons = inIt
    ? [...course.lessons, lessonId]
    : course.lessons.filter((each) => each !== lessonId)
  return saveDeviceCourse(store, { ...course, lessons })
}
