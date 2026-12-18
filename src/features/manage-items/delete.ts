import {
  type OwnCourse,
  type OwnCourseId,
  type OwnLesson,
  type OwnLessonId,
  type DeviceCoursesStore,
} from '@/entities/course'

export interface DeletedLesson {
  readonly lesson: OwnLesson
  readonly at: number
  readonly inCourses: readonly { readonly course: OwnCourseId; readonly at: number }[]
}

export interface DeletedCourse {
  readonly course: OwnCourse
  readonly at: number
}

export function deleteOwnLesson(store: DeviceCoursesStore, id: OwnLessonId): DeletedLesson | null {
  const { lessons, courses } = store.getState()
  const at = lessons.findIndex((each) => each.id === id)
  const lesson = lessons[at]
  if (!lesson) return null
  const inCourses = courses.flatMap((course) => {
    const index = course.lessons.indexOf(id)
    return index < 0 ? [] : [{ course: course.id, at: index }]
  })
  store.setState({
    lessons: lessons.filter((each) => each.id !== id),
    courses: courses.map((course) =>
      course.lessons.includes(id)
        ? { ...course, lessons: course.lessons.filter((each) => each !== id) }
        : course,
    ),
  })
  return { lesson, at, inCourses }
}

export function restoreOwnLesson(store: DeviceCoursesStore, deleted: DeletedLesson): void {
  const { lessons, courses } = store.getState()
  if (lessons.some((each) => each.id === deleted.lesson.id)) return
  store.setState({
    lessons: lessons.toSpliced(Math.min(deleted.at, lessons.length), 0, deleted.lesson),
    courses: courses.map((course) => {
      const was = deleted.inCourses.find((each) => each.course === course.id)
      return was
        ? {
            ...course,
            lessons: course.lessons.toSpliced(
              Math.min(was.at, course.lessons.length),
              0,
              deleted.lesson.id,
            ),
          }
        : course
    }),
  })
}

export function deleteOwnCourse(store: DeviceCoursesStore, id: OwnCourseId): DeletedCourse | null {
  const { courses } = store.getState()
  const at = courses.findIndex((each) => each.id === id)
  const course = courses[at]
  if (!course) return null
  store.setState({ courses: courses.filter((each) => each.id !== id) })
  return { course, at }
}

export function restoreOwnCourse(store: DeviceCoursesStore, deleted: DeletedCourse): void {
  const { lessons, courses } = store.getState()
  if (courses.some((each) => each.id === deleted.course.id)) return
  const kept = new Set<string>(lessons.map((each) => each.id))
  const course = {
    ...deleted.course,
    lessons: deleted.course.lessons.filter((each) => kept.has(each)),
  }
  store.setState({ courses: courses.toSpliced(Math.min(deleted.at, courses.length), 0, course) })
}
