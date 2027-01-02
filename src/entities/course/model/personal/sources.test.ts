import { COVER_PAINTS, COVER_PICTURES } from '@piano/ui/music'
import { describe, expect, it } from 'vitest'
import { composeSources, createMemoryStorage } from '@/shared/lib'

import { personalLessonId } from './ids'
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

it('keeps a lesson this version of the app cannot read in its course', () => {
  const { store, courses, course, lesson } = personalCourse()
  const unread = {
    id: personalLessonId(7),
    saved: { id: 'lesson-7', blocks: 'from a later version' },
  }
  store.setState(({ courses: [held] }) => ({
    unread: [unread],
    courses: held ? [{ ...held, lessons: ['scales-in-c', unread.id, lesson] }] : [],
  }))
  courses.rename(course, 'Morning practice', 'en')
  expect(courses.lessonIds(course)).toStrictEqual(['scales-in-c', unread.id, lesson])
  courses.remove(course)?.()
  expect(courses.lessonIds(course)).toStrictEqual(['scales-in-c', unread.id, lesson])
})

it('says a title too long was not kept, and saves the rest of the change', () => {
  const { store, courses, course } = personalCourse()
  const title = { en: 'x'.repeat(81), ru: 'Вечер' }
  expect(courses.save(course, { title, lessons: [] })).toBe(false)
  expect(store.getState().courses[0]).toMatchObject({
    title: { en: 'Evening practice' },
    lessons: [],
  })
})

it('names the copy of a lesson or course with a long name by as much of it as fits', () => {
  const { store, courses, course, lesson } = personalCourse()
  const { editing } = personalLessonSource(store)
  const long = 'x'.repeat(80)
  const copyOf = (name: string) => `${name} copy`
  courses.rename(course, long, 'en')
  editing?.rename(lesson, long, 'en')
  expect(courses.duplicate(course, copyOf, 'en')).not.toBeNull()
  expect(editing?.duplicate(lesson, copyOf, 'en')).not.toBeNull()
  const named = `${'x'.repeat(75)} copy`
  expect(store.getState().courses[1]?.title.en).toBe(named)
  expect(store.getState().lessons[1]?.title.en).toBe(named)
})
