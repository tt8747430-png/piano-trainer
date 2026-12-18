import { describe, expect, it } from 'vitest'
import { PERSONAL_STEPS } from './steps'

describe('the personal library save, version 1 to 2', () => {
  it('names each course and its line in both languages, as a lesson is', () => {
    const v1 = {
      lessons: [],
      courses: [
        { id: 'own-course-1', title: 'Hymns', line: 'Sunday', look: {}, lessons: ['own-lesson-1'] },
      ],
      nextLesson: 2,
      nextCourse: 2,
    }
    expect(PERSONAL_STEPS[1](v1)).toStrictEqual({
      ...v1,
      courses: [
        {
          id: 'own-course-1',
          title: { en: 'Hymns', ru: 'Hymns' },
          line: { en: 'Sunday', ru: 'Sunday' },
          look: {},
          lessons: ['own-lesson-1'],
        },
      ],
    })
  })

  it('leaves a save it cannot read as it is', () => {
    expect(PERSONAL_STEPS[1]('broken')).toBe('broken')
  })
})

describe('the personal library save, version 2 to 3', () => {
  it('calls what a course is for its summary, as every course does', () => {
    const v2 = {
      lessons: [],
      courses: [{ id: 'own-course-1', title: { en: 'A', ru: 'A' }, line: { en: 'B', ru: 'B' } }],
    }
    expect(PERSONAL_STEPS[2](v2)).toStrictEqual({
      lessons: [],
      courses: [{ id: 'own-course-1', title: { en: 'A', ru: 'A' }, summary: { en: 'B', ru: 'B' } }],
    })
  })

  it('leaves a save it cannot read as it is', () => {
    expect(PERSONAL_STEPS[2]('broken')).toBe('broken')
  })
})

describe('the personal library save, version 3 to 4', () => {
  it('leaves each course on no shelf yet, so it sits on the first', () => {
    const v3 = { lessons: [], courses: [{ id: 'own-course-1', title: { en: 'Set', ru: 'Set' } }] }
    expect(PERSONAL_STEPS[3](v3)).toStrictEqual({
      lessons: [],
      courses: [{ id: 'own-course-1', title: { en: 'Set', ru: 'Set' }, shelf: null }],
    })
  })

  it('leaves a save it cannot read as it is', () => {
    expect(PERSONAL_STEPS[3]('broken')).toBe('broken')
  })
})
