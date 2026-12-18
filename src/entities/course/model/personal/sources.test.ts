import { describe, expect, it } from 'vitest'
import { composeSources, createMemoryStorage } from '@/shared/lib'
import { FOLDER_PAINTS, FOLDER_PICTURES } from '@/entities/library/@x/course'
import { personalCourseSource, personalLessonSource } from './sources'
import { createPersonalStore } from './store'

const LOOK = { picture: FOLDER_PICTURES[0], paint: FOLDER_PAINTS[0] }

function personalCourse() {
  const store = createPersonalStore({
    storage: createMemoryStorage(),
    otherTabs: new EventTarget(),
  })
  const lessons = composeSources([personalLessonSource(store)])
  const courses = personalCourseSource(store, lessons)
  const course = courses.making?.create('Evening practice', LOOK, 'basics')
  const lesson = lessons.making?.create('Left hand alone')
  if (!course || !lesson || !courses.editing) throw new Error('nothing was made')
  courses.editing.save(course, { lessons: ['scales-in-c', lesson] })
  return { store, courses: courses.editing, course, lesson }
}

describe('a personal course holding a lesson that is not on the device', () => {
  it('keeps it when another lesson is added', () => {
    const { store, courses, course, lesson } = personalCourse()
    courses.holdLesson(course, 'chords-in-c', true)
    expect(store.getState().courses[0]?.lessons).toStrictEqual([
      'scales-in-c',
      lesson,
      'chords-in-c',
    ])
  })

  it('keeps it when another lesson is taken out', () => {
    const { store, courses, course, lesson } = personalCourse()
    courses.holdLesson(course, lesson, false)
    expect(store.getState().courses[0]?.lessons).toStrictEqual(['scales-in-c'])
  })

  it('names it among the lessons the course holds', () => {
    const { courses, course, lesson } = personalCourse()
    expect(courses.lessonIds(course)).toStrictEqual(['scales-in-c', lesson])
  })
})
