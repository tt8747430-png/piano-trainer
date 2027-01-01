import { COVER_PAINTS, COVER_PICTURES } from '@piano/ui/music'
import { describe, expect, it } from 'vitest'
import { composeSources, createMemoryStorage } from '@/shared/lib'

import { personalCourseSource, personalLessonSource } from './sources'
import { createPersonalStore } from './store'

const LOOK = { picture: COVER_PICTURES[0], paint: COVER_PAINTS[0] }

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

describe('a personal course on a shelf', () => {
  it('moves to another shelf and keeps its lessons', () => {
    const { store, courses, course, lesson } = personalCourse()
    expect(courses.setShelf(course, 'chords')).toBe(true)
    expect(store.getState().courses[0]).toMatchObject({
      shelf: 'chords',
      lessons: ['scales-in-c', lesson],
    })
  })
})

it('keeps the name when its field is emptied, and saves the rest of the change', () => {
  const { store, courses, course } = personalCourse()
  courses.save(course, {
    title: { en: ' ', ru: 'Вечер' },
    summary: { en: 'Ten minutes', ru: '' },
    lessons: [],
  })
  expect(store.getState().courses[0]).toMatchObject({
    title: { en: 'Evening practice' },
    summary: { en: 'Ten minutes' },
    lessons: [],
  })
})

it("keeps another device's text of a lesson beside it, under a marked name", () => {
  const { store, lesson } = personalCourse()
  const { editing } = personalLessonSource(store)
  const [theirs] = store.getState().lessons
  if (!theirs || !editing) throw new Error('nothing was made')
  expect(editing.keepBeside(theirs, 'From another device')).toBe(true)
  const [first, beside] = store.getState().lessons
  expect(first?.id).toBe(lesson)
  expect(beside?.id).not.toBe(lesson)
  expect(beside?.title.en).toBe('Left hand alone (From another device)')
})
